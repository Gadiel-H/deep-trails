/** @inline */
export type ToFunction<T> = T &
    object &
    ([Extract<T, Function>] extends [never] ? (...args: never[]) => unknown : Extract<T, Function>);

/** @inline */
export type CallableFuncWithReturnType<T, ExpectedReturn, DefaultFunc extends Function> = [
    Extract<T, Function>
] extends [never]
    ? T & object & DefaultFunc
    : Extract<T, (...args: any[]) => ExpectedReturn>;
