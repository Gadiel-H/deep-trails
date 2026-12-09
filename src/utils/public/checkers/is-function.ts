import { ToFunction } from "./to-function.types";

/**
 * Checks whether a value is any function.
 *
 * @example
 * isFunction(class Trail {})  // true
 * isFunction(async () => {})  // true
 * isFunction(function () {})  // true
 *
 * @since 3.0.0-beta.0
 * @compatibleSince 3.0.0
 */
export const isFunction = <T>(value: T): value is ToFunction<T> => typeof value === "function";
