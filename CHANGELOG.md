# Changelog

> ⚠️ Beta releases may introduce breaking changes.

For more details about a release, click on the corresponding version.

## [v3.0.0] - 2026-12-27

> Changes since [v3.0.0-beta.3](#v300-beta3---2026-03-03).

### Added

- `isAsyncGeneratorFunction()`.
- `PropertiesIterable` to describe `PropertiesIterator()` instances.
- `PropertiesIterable.getSize()` and `.clear()`; clearing releases captured references, leaves its methods finished, sets `.object` to `null`, and makes `getSize()` return `undefined`.
- `"first"` and `"last"` support as argument in `PropertiesIterable.peek()`.
- Visit-log types now accept a root type parameter to preserve context precision.
- `deepIterate()`'s `onGetter` option to execute, catch, or handle property getters (not in `.entries()`); default: `"catch-error"`, with caught errors exposed as `getterError.cause`.
- `Control.setValue()` to update a node in the source object and traversal context, with a result describing success or failure.

### Removed

> All removals below are breaking changes.

- The shared `toPathString.options` object and its `useBrackets` option were removed; pass `{ notation, extraKey }` per call or set `toPathString.notation`.
- The deprecated `checkers` object, `ArrayIterator()`, and `MethodIterator()` are no longer exported.
- `deepIterate()` no longer accepts the `callbackWrapper` option; use bound callbacks.
- The unused `T` type parameter is removed from `toPathString()`.
- Renamed (just different name):
    - `isInteger()` --> `isIntegerLike()`
    - `Control.stopParentNow` --> `.stopParent`
    - `Control.finishNow` --> `.finish`
    - `Snapshot` --> `TraversalContext`
- Replaced (different name and behavior):
    - `Options.maxParentVisits` --> `.onCircular`
    - `Control.useEntry()` --> `.setValue()`
    - `EntriesIterator` --> `PropertiesIterable`
    - `PropertiesIterable.size` --> `.getSize()`
    - `PropertiesIterable.destroy()` --> `.clear()`

### Fixed

- **Breaking:** `Control` now takes only the `V` type parameter (not `<K, V>`), which also determines the value accepted by `setValue()`.
- **Breaking:** `Callback` now defaults its root type parameter to `P` instead of `any`.
- **Breaking:** `deepIterate.options` is a protected null-prototype object that rejects accessors, unknown properties, and prototype changes.
- **Breaking:** `toSimpleString()` now:
    - Validates built-ins with `instanceof`, falling back to `Object.prototype.toString.call()` for non-instances.
    - Has an object-tags table without prototype.
    - Escapes strings and stringifies invalid dates as `"Invalid Date"` instead of throwing.
- **Breaking:** `isPlainObject()` and `isArrayLike()` type predicates now exclude functions; they narrow to non-function objects and to strings or array-like objects, respectively.
- **Breaking:** `toFunctionString()` changes function-string representations and improves function, class, native, async, generator, and arrow detection. Only empty names are anonymous; unreadable names or sources and symbol names are handled safely, and async-arrow detection supports up to three nested parenthesis levels.

- `deepIterate()` now resets `skipKey` and `skipValue` when `skipNode` skips a node, preventing those flags from also skipping the next node.
- When a callback throws, `deepIterate()` now throws an error whose `cause` is the original thrown value.
- `isArrayLike()` and `isBoundFunction()` now return `false` instead of throwing when proxy or getter reads fail.
- `isFunction()` now supports constructor signatures in its type constraint.
- Removed the `@internal` tag from `toPathString()` helper types.

### Changed

- **Breaking:** Custom `entries()` errors now propagate from `deepIterate()`.
- **Breaking:** `typeOf.useCache` now defaults to `false`, and `makeIterator()` uses `instanceof` for excluded built-in objects, affecting cross-realm instances and modified prototypes.
- **Breaking:** Parent contexts and array paths are frozen at runtime.
- **Breaking:** Callback child contexts and visit-log entries are now typed as readonly.
- **Breaking:** The `isIntegerLike()` type predicate now excludes objects and narrows strings to \``${number}`\`.
- **Breaking:** `isAsyncFunction()` and `isGeneratorFunction()` now exclude async generators; `isBoundFunction()` excludes functions with an own `prototype`.
- **Breaking:** The `ParentContext` type is now split into `SubParentContext` and `RootContext`, with distinct `key` types.
- **Breaking:** `ChildContext` now reflects `onGetter` results in its type; `ChildBaseContext`, `ChildValueRead`, and `ChildValueError` are exported.
- **Breaking:** `TraversalContext` and `deepIterate()` now order their type parameters as `<P, K, V, R>`.
- **Breaking:** Function-checker signatures narrow input types more precisely.
- **Breaking:** `PropertiesIterator()` validates its arguments and requires `keysGetter` to return an array.
- **Breaking:** `onCircular` callbacks must return `"iterate"` or `"skip"` (only `"iterate"` continues traversal); the default changed from a callback based on `maxParentVisits` to `"skip-node"`.
- **Breaking:** `[Symbol.iterator]()` no longer resets a `PropertiesIterable`'s shared iteration state.

- `PropertiesIterable.peek()` converts relative positions to numbers
- `toSimpleString()` clears its cache at 5000 entries.
- `deepIterate()` now uses lighter property iterators.
- `typeOf()` is now always used without cache inside the library.

### Documentation

- Public API documentation now consistently uses `@since` and `@compatibleSince`.
- Added and clarified examples and member descriptions across `deepIterate`, `PropertiesIterator`, `PropertiesIterable`, contexts, visit logs, and string/type utilities.

## [v3.0.0-beta.3] - 2026-03-03

> Changes since [v3.0.0-beta.2](#v300-beta2---2026-01-12).

### Added

- Object validations now also report excess properties ("path: unexpected = value").
  For now, this only affects options validation in `deepIterate` and the `deepIterate.options` object.

- Added the `notation` option to `toPathString`. It will replace `useBrackets` in v3.0.0.

- Added the `onCircular` option to `deepIterate`. It will replace `maxParentVisits` in v3.0.0.

- Added warnings for deprecated features (`console.warn("deep-trails: ...")`).

### Changed

- The `CallbackThis` type in `DeepIterate` has been renamed to `Snapshot`, and its API is now read-only.
  This affects both the callback and the return value of `deepIterate`.

- `isArrayLike` now also considers objects missing the last index as array-like.
  This affects validations using this checker, including those performed internally by `deepIterate`.

- `isInteger` has been renamed to `isIntegerLike`.

- `toPathString` now uses the `options.extraKey` argument only if it is explicitly provided (in each call).
  You will notice this if you defined `toPathString.options.extraKey`.

- `deepIterate` now always uses mixed notation to create paths if `options.pathType === "string"`.

### Fixed

- `deepIterate` can now iterate over objects whose size or length cannot be numerically compared.
  For example, you can now iterate over `FormData` instances.

- Value conversions are now used in object validations (where possible) instead of the original values.
  For example, if you pass `{ pathType: "Array" }` as options in `deepIterate`, it will be transformed to `{ pathType: "array" }`.

- Now `toFunctionString` no longer depends on the function to be represented having the `toString` property.

### Performance

- `isArrayLike` is now faster by validating the `length` property using operators instead of a function call.
  This is more noticeable when used thousands or millions of times.

- The `deepIterate` core now performs fewer unnecessary object reads and writes.
  The improvement is more noticeable in deeper traversals.

- `deepIterate` now uses lighter iterators for objects with an inherited `entries` method or that are array-like.

### Deprecated

These functions and options will be removed in v3.0.0

- The `ArrayIterator` and `MethodIterator` factories were deprecated because they are redundant. Use native iterators instead.

- The `callbackWrapper` option in `deepIterate` was deprecated because it can conflict with the callback itself.

- The `maxParentVisits` option in `deepIterate` was deprecated. Use `onCircular` instead.

- The `useBrackets` option in `toPathString` was deprecated. Use `notation` instead.

- The `isInteger` function was deprecated. Use `isIntegerLike` instead.

### Documentation

- Corrected and improved the changelog, home page, and contribution guide.

## [v3.0.0-beta.2] - 2026-01-12

> Changes since [v3.0.0-beta.1](#v300-beta1---2025-12-15).

### Changed

- The `size` getter in iterators created by `MethodIterator` now detects
  `Map` and `Set` instances directly instead of relying on `typeOf(object)`.

### Fixed

- In factory-created iterators, calling `next()` no longer advances the internal index once iteration has finished.

- Calling `[Symbol.iterator]()` in factory-created iterators always returns a simple iterator.
  Previously, it returned `null` after `destroy()` was called.

- Added the missing export for the `isArrowFunction()` type checker.

### Performance

- Reduced allocations in the iterator factories.

### Documentation

- Improved and corrected documentation in the public API.

## [v3.0.0-beta.1] - 2025-12-15

> Changes since [v3.0.0-beta.0](#v300-beta0---2025-12-08).

### Changed

- The functions in `utils.checkers` are now available directly from `utils` and "deep-trails/utils". `utils.checkers` is still available, but will be removed in stable version 3.0.0.

## [v3.0.0-beta.0] - 2025-12-08

> Changes since [v2.0.0](#v200---2025-04-22).

### Added

- Type declarations to use inside and outside the project.
- Object validation using internal schemas.
- 3 factory functions for creating entries iterators.
- 2 extra module formats: CommonJS and IIFE.
- More type checkers in `utils.checkers`.
- More options and functionalities in `deepIterate()`, `utils.toPathString()` and `utils.typeOf()`.

### Changed

- **BREAKING:** The entire project structure and API has changed.
- Name changes in the main entry point:
    - `is` --> `utils.checkers`
        - `object()` --> `isNoFnObject()`
        - `function()` --> `isFunction()`
        - `any_object()` --> `isObject()`
        - `plain_object()` --> `isPlainObject()`
        - The other checker functions have been removed.
    - `stringifySimple()` --> `utils.toSimpleString()`
    - `stringifyPath()` --> `utils.toPathString()`
    - `defaultSettings` --> `deepIterate.options`

### Performance

- Improved performance and memory usage.

### Security

- Stronger security through types and schemas.

### DX

- Upgraded TypeScript integration and dev experience.

### Removed

- These functions and modules were removed because they were not useful or were poorly designed:
    - `pathUtils`
        - `getValueAt()`
        - `setValueAt()`
        - `pathExistsAt()`
    - `fTypeOf()`
    - `sTypeOf()`
    - `deepIterate.help()`
    - And the majority of methods at `is` (currently `utils.checkers`).

## [v2.0.0] - 2025-04-22

> Changes since [v1.0.0](#v100---2025-04-16).

### Added

- New type-checking functions added to `is`.

- Exposed the `is` object as part of the public API. It provides type-checking helpers.

### Changed

- deep-trails is now developed with TypeScript.

- The `deepIterate` and `deepIterate.help` functions have been slightly refactored to be more organized.

## [v1.0.0] - 2025-04-16

**First public version of deep-trails.**

[v3.0.0]: https://github.com/Gadiel-H/deep-trails/releases/tag/v3.0.0
[v3.0.0-beta.3]: https://github.com/Gadiel-H/deep-trails/releases/tag/v3.0.0-beta.3
[v3.0.0-beta.2]: https://github.com/Gadiel-H/deep-trails/releases/tag/v3.0.0-beta.2
[v3.0.0-beta.1]: https://github.com/Gadiel-H/deep-trails/releases/tag/v3.0.0-beta.1
[v3.0.0-beta.0]: https://github.com/Gadiel-H/deep-trails/releases/tag/v3.0.0-beta.0
[v2.0.0]: https://github.com/Gadiel-H/deep-trails/releases/tag/v2.0.0
[v1.0.0]: https://github.com/Gadiel-H/deep-trails/releases/tag/v1.0.0
