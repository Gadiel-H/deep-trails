import { toFunctionString } from "../index.js";
import { ToFunction } from "./to-function.types.js";

/**
 * Checks whether a value is a native function.
 *
 * Detection relies on the string created by `toFunctionString`.
 *
 * @requires {@linkcode toFunctionString}
 *
 * @example
 * isNativeFunction(Array)             // true
 * isNativeFunction(Map)               // true
 * isNativeFunction((() => 0).bind())  // true
 *
 * @since 3.0.0-beta.0
 * @compatibleSince 3.0.0
 */
export const isNativeFunction = <T>(value: T): value is ToFunction<T> => {
    if (typeof value !== "function") return false;

    return toFunctionString(value).startsWith("[Native");
};
