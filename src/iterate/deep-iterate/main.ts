"use strict";

// ----- Types -----
import type { Callback, Options, TraversalContext } from "../../types/deep-iterate/index";

// ----- Helpers -----
import { validateObject } from "../../__schemas/index.js";
import { defaultOptions } from "./helpers/default-options/index.js";
import { paramsSchema } from "./schemas/params-schema.js";
import { isPlainObject } from "../../utils/public/index.js";
import { createLog } from "./helpers/log-creators.js";

// ----- Core -----
import { makeIterator } from "./helpers/iterator-selector.js";
import { deepIterateCore } from "./core.js";

/**
 * Default options argument for deepIterate.
 *
 * They are necessary when an option is not entered.
 *
 * @throws TypeError if some option is of invalid type.
 *
 * @since 3.0.0-beta.0
 * @compatibleSince 3.0.0
 */
deepIterate.options = defaultOptions;

/**
 * Deeply iterates over objects and data structures with high context and control.
 *
 * @remarks
 * - Some types of objects are excluded: Date, Promise, RegExp, Error, WeakMap, WeakSet, and functions.
 * - You can handle getters and circular references with the `onGetter` and `onCircular` options.
 * - Errors thrown by custom `entries()` methods propagate to the caller.
 * - You can get a visit log by changing the `visitLogType` option.
 * - Traversal is recursive, so very deeply nested structures may exhaust the call stack.
 *
 * **Type parameters**:
 * - **P**: Parent objects.
 * - **K**: Keys.
 * - **V**: Child values.
 * - **R**: Root object.
 *
 * @param object - The root node to start the iteration.
 * @param callback - Function to execute on each node before iterating it.
 * @param options - Options to customize traversal behavior. Defaults to `deepIterate.options`.
 *
 * @returns The arguments and visit log in a plain object.
 *
 * @throws TypeError if the arguments are invalid.
 *
 * @example
 * // Print visited nodes
 * import { deepIterate } from "deep-trails";
 * import { toSimpleString } from "deep-trails/utils";
 *
 * deepIterate(
 *     { a: { b: { c: ["d", "f", "g"] } } },
 *     ({ path, value }) => {
 *         console.log(path, "=", toSimpleString(value));
 *     },
 *     { pathType: "string" }
 * );
 *
 * @example
 * // Iterate selectively
 * import { deepIterate } from "deep-trails";
 *
 * const obj = {
 *     nested: { skip: true },
 *     collection: new Map([["key", { value: 1 }]]),
 *     stopHere: true,
 *     afterStop: { skipped: true }
 * };
 *
 * deepIterate(obj, ({ path, key, value }, _parent, ctrl) => {
 *     ctrl.skipNode = !(value instanceof Map);
 *     ctrl.stopParent = key === "stopHere";
 *
 *     console.log({ path, value });
 * });
 *
 * @example
 * // Normalize values
 * import { deepIterate } from "deep-trails";
 * import { isIntegerLike } from "deep-trails/utils";
 *
 * const obj = { name: " Ada ", score: "42" };
 *
 * deepIterate(obj, ({ value }, _parent, ctrl) => {
 *     if (isIntegerLike(value)) {
 *         ctrl.setValue(Number(value));
 *     } else if (typeof value === "string") {
 *         ctrl.setValue(value.trim().toLowerCase());
 *     }
 * });
 *
 * @since 1.0.0
 * @compatibleSince 3.0.0
 */
export function deepIterate<P extends object = object, K = unknown, V = unknown, R extends P = P>(
    object: R,
    callback: Callback<P, K, V, R> = () => {},
    options: Partial<Options<P, K, V>> = deepIterate.options as Options<P, K, V>
): TraversalContext<P, K, V, R> {
    let optionsCopied = false;
    let optionsCopy: Readonly<Options<P, K, V>> = options as any;

    if (isPlainObject(options)) {
        optionsCopy = { ...options } as any;
        optionsCopied = true;
    }

    validateObject(
        { object, callback, options: optionsCopy },
        paramsSchema,
        { options: deepIterate.options },
        "inputs in deepIterate"
    );

    if (!optionsCopied) {
        optionsCopy = { ...options } as Options<P, K, V>;
    }

    Object.freeze(optionsCopy);

    const { exposeVisitLog, visitLogType } = optionsCopy;
    const visitLog = createLog[visitLogType as any]();

    const traversalCtx: TraversalContext<P, K, V, R> = Object.freeze({
        root: object,
        options: optionsCopy,
        callback,
        visitLog
    });
    const cbThis = { ...traversalCtx };

    if (exposeVisitLog) {
        (cbThis as any).visitLog = visitLog;
    } else {
        delete (cbThis as any).visitLog;
    }

    Object.freeze(cbThis);
    const boundCallback = callback.bind(cbThis);

    const { pathType } = optionsCopy,
        finishedSymbol = Symbol("FINISH"),
        iterator = makeIterator<P>(object, optionsCopy.onGetter),
        size = iterator?.size,
        rootPath = (pathType === "string" ? "" : Object.freeze([])) as "" | readonly [];

    try {
        const hasEmptySize = Number.isInteger(size) ? (size as any) <= 0 : false;
        if (!iterator || hasEmptySize) {
            throw finishedSymbol;
        }

        deepIterateCore<P>({
            object: object,
            callback: boundCallback,
            options: optionsCopy,
            visitLog: visitLog,

            visitsCounter: new Map([[object, 0]]),
            cbAlias: "The callback",

            utils: {
                finishedSymbol,
                toPathStringOptions: { notation: "mixed" }
            },

            iterator: iterator,
            context: {
                value: object,
                depth: 0,
                path: rootPath,
                role: "root",
                visits: 0 as 1, // deepIterateCore reasigns it
                index: -1,
                key: null,
                parentValue: null,
                size: iterator.size
            }
        });
    } catch (value) {
        if (value !== finishedSymbol) throw value;
    }

    return traversalCtx;
}

Object.defineProperty(deepIterate, "options", {
    value: defaultOptions,
    writable: false,
    configurable: false,
    enumerable: true
});
