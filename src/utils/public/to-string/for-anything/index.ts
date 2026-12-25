"use strict";

import { typeOf, toFunctionString, isObject } from "../../index.js";
import { objectCases as cases } from "./helpers.js";

/** Cache for primitive data. */
const cache: Map<unknown, string> = new Map();
const toString = Object.prototype.toString;

/**
 * Creates a simple, readable string for any value, similar to `console.log`.
 *
 * @remarks
 * - Uses {@linkcode toFunctionString} to stringify functions.
 * - Uses caching, and is faster with primitives and functions.
 * - Clears the cache every 5000 items.
 *
 * @param value - Value to stringify.
 * @returns String representation of the value.
 *
 * @example
 * toSimpleString(Set)       // "[NativeFunction: Set]"
 * toSimpleString([ 2, 4 ])  // "Array(2) [ ... ]"
 * toSimpleString(/abc/i)    // "/abc/i"
 * toSimpleString("abc")     // '"abc"'
 * toSimpleString("Hello\n") // '"Hello\\n"'
 *
 * @since 3.0.0-beta.0
 * @compatibleSince 3.0.0
 */
export function toSimpleString(value: unknown): string {
    if (!(0 in arguments)) return "";

    let string = cache.get(value);
    if (string != null) return string;

    const type = typeof value;

    if (!isObject(value)) {
        if (type === "string") string = JSON.stringify(value);
        else if (type === "bigint") string = `${value}n`;
        else string = String(value);

        if (cache.size === 5_000) cache.clear();

        cache.set(value, string);
        return string;
    }

    if (type === "function") {
        return toFunctionString(value as Function);
    }

    const objType = typeOf(value, false);

    return objType in cases ? cases[objType](value) : toString.call(value);
}
