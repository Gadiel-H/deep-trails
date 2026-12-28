<div style="text-align: center;">

<h1>deep-trails</h1>

<p>
<a href="https://gadiel-h.github.io/deep-trails">Documentation</a> |
<a href="https://github.com/gadiel-h/deep-trails/tree/main/CHANGELOG.md">Changelog</a> |
<a href="https://github.com/gadiel-h/deep-trails/tree/main/CONTRIBUTING.md">Contributing</a> |
<a href="https://github.com/gadiel-h/deep-trails/tree/main/examples">Examples</a> |
<a href="https://raw.githack.com/gadiel-h/deep-trails/main/examples/json-filter.html">Demo</a>
</p>

<p>
<a href="https://www.npmjs.com/package/deep-trails"><img src="https://img.shields.io/npm/v/deep-trails" alt="NPM version"></a>
<a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-red.svg" alt="License: MIT"></a>
<a href="https://github.com/gadiel-h/deep-trails/issues"><img src="https://img.shields.io/github/issues/gadiel-h/deep-trails" alt="GitHub issues"></a>
<a href="https://github.com/gadiel-h/deep-trails/stargazers"><img src="https://img.shields.io/github/stars/gadiel-h/deep-trails" alt="Stars"></a>
</p>

<p>A dev-friendly TypeScript library for traversing and transforming nested data with rich context and fine-grained control.</p>

</div>

## Why deep-trails?

- **Rich context:** Get each node's path, depth, index, and parent; enable the visit log for history.

- **Precise control:** Skip nodes or keys, stop traversal, and update values in place.

- **Edge-case handling:** Handle circular references and getter errors.

- **TypeScript-first, zero runtime dependencies:** Modular API for ESM, CommonJS, and browsers.

## Installation

### Package managers

```bash
npm install deep-trails
# or
pnpm add deep-trails
# or
yarn add deep-trails
# or
bun add deep-trails
```

### CDN (browsers)

```html
<script src="https://unpkg.com/deep-trails@3.0.0/dist/iife.min.js"></script>
<script>
    const { deepIterate, utils, iterate } = DeepTrails;
</script>
```

## Getting started

This guide introduces `deepIterate`, `PropertiesIterator`, and selected utilities.

### Basic usage

[deepIterate documentation.][deepIterate]

```js
import { deepIterate } from "deep-trails";

const object = { a: { b: { c: "d" }, e: "f" } };

deepIterate(object, ({ path, value }) => {
    console.log(path, "=", value);
});

// [ "a" ] = { b: { c: "d" }, e: "f" }
// [ "a", "b" ] = { c: "d" }
// [ "a", "b", "c" ] = "d"
// [ "a", "e" ] = "f"
```

`deepIterate()` uses array-like entries (including arrays) first, then inherited `entries()` methods (such as those on `Map` and `Set`), then own properties. Functions, `Date`, `Promise`, `RegExp`, `Error`, `WeakMap`, and `WeakSet` instances are skipped.

### Nodes context

The callback receives a context object for the child and another for the parent.

They contain information about each node's position in the structure and the traversal.

[ChildContext documentation.][ChildContext]

[ParentContext documentation.][ParentContext]

```js
deepIterate(object, function (child, parent) {
    // The first child of a new parent
    if (parent.visits === 1 && child.index === 0) {
        // Do something...
    }

    // The last child of this parent
    if (parent.size != null && child.index === parent.size - 1) {
        // Do something...
    }

    // When this parent is the root node
    if (parent.role === "root") {
        // Do something...
    }

    // When there is a getter error
    // In this case the value is undefined
    if (child.getterError) {
        console.error(child.getterError);
        return;
    } else {
        // Use value...
    }
});
```

### Control object

Use the control object to change the traversal flow or update the current node's value.

[Control documentation.][Control]

#### Changing the flow

```js
deepIterate(object, (child, parent, control) => {
    control.skipNode = child.depth >= 10;

    control.stopParent = child.index >= 100;

    control.finish = child.key === "finishHere";

    control.stopParentAfterNode = child.value instanceof Map;

    // Useful when the iterateKeys option is true
    // Keep in mind that control.skipNode has priority
    control.skipKey = !Array.isArray(child.key);
});
```

#### Updating node values

`control.setValue()` updates the value in the source structure when possible. If traversal continues into that node, its updated value becomes the parent object in contexts for its children.

Check its result to see whether the update succeeded.

[setValue() documentation.][Control.setValue]

```js
deepIterate(object, ({ value }, _parent, control) => {
    if (typeof value === "string") {
        const result = control.setValue(value.trim());

        if (!result.ok) {
            console.error("Could not update value:", result.errorCode);
        }
    }
});
```

### Options

You can also pass options to customize behavior independently of the callback.

[Options documentation.][Options]

```js
deepIterate(object, ({ value }) => console.log(value), {
    // Visit a circular node at most twice; then skip it.
    onCircular: ({ visits }) => (visits < 2 ? "iterate" : "skip"),
    visitLogType: "map",
    pathType: "string",
    iterateKeys: true, // Allows iterating keys when they are objects
    onGetter: "catch-error"
});

// Set defaults for calls that do not pass options.
Object.assign(deepIterate.options, { pathType: "string" });
```

### Visit log

Set `visitLogType` to enable a log; it is available in the returned context and, by default, inside the callback.

[VisitLog documentation][VisitLog]

```ts
// The visit log is available after the iteration.
const { visitLog } = deepIterate(
    object,
    function (child, parent) {
        const log = this.visitLog;

        if (log instanceof Map) {
            const parentHistory = log.get(parent.value);
            const firstParentContext = parentHistory?.[0];
            // Use the parent's traversal history...
        }
    },
    { visitLogType: "map" }
);

const rootHistory = visitLog instanceof Map ? visitLog.get(object) : undefined;
```

### PropertiesIterator

You can make stateful iterators with this factory function.

You can detach its methods, clear references, reset the iteration, peek at entries, and more. The iterator is stateful: call `reset()` before iterating again. Multiple iterators created from the same instance share its state.

[PropertiesIterator documentation][PropertiesIterator] (the factory).

[PropertiesIterable documentation][PropertiesIterable] (the type of the instances).

```js
import { PropertiesIterator } from "deep-trails/iterate";

const iter = PropertiesIterator({ a: 1, b: 2, c: 3 });
const { reset, next, peek, clear } = iter;

for (const [key, value, index] of iter) {
    console.log(key, "=", value, "at index", index);
}
// a = 1 at index 0
// b = 2 at index 1
// c = 3 at index 2

console.log("Previous state:", peek(-1));
// { done: false, value: [ "c", 3, 2 ] }

reset();
console.log("First state again:", next());
// { done: false, value: [ "a", 1, 0 ] }

clear();

// After clear
iter.object; // null
iter.getSize(); // undefined
next(); // { done: true, value: null }
peek(); // { done: true, value: null }
reset(); // false
clear(); // false
```

### Utils

The utilities include type checks, string formatting, and basic value inspection.

[utils documentation][utils].

```js
import { deepIterate } from "deep-trails";
import {
    toSimpleString as str,
    toPathString as strPath,
    typeOf,
    isPlainObject,
    isNoFnObject
} from "deep-trails/utils";

const data = { users: [{ name: "Ada" }, { name: "Linus" }], active: true };

deepIterate(data, function ({ path, value, getterError }, _, ctrl) {
    if (getterError) return;

    if (isNoFnObject(value) && !Array.isArray(value) && !isPlainObject(value)) {
        ctrl.skipNode = true;
        return;
    }

    // Prints a path string independent of the pathType option
    console.log(strPath(path) + ":", typeOf(value), "=", str(value));
});
```

### Types

Use the deep-trails types to improve type safety and make refactoring easier.

```ts
import { deepIterate } from "deep-trails";
import type { Callback, Options } from "deep-trails/types/deep-iterate";

const object = { a: { b: { c: "d" }, e: "f" } };

const callback = ((node, parent, ctrl) => {}) satisfies Callback<typeof object>;

const myOptions = {
    pathType: "string",
    visitLogType: "map",
    onGetter: "catch-error",
    onCircular: "skip-node"
} satisfies Partial<Options<object>>;

deepIterate(object, callback, myOptions);
```

---

With this, you now have a solid foundation for using deep-trails in your own traversals.

If you find it useful, you can support the project by starring the repository or, if you'd like, contributing ideas and improvements.

## Contributing

If you want to contribute, please start reading the [contributing] guide.

## License

This project is distributed under the MIT [license](./LICENSE).

[contributing]: https://github.com/gadiel-h/deep-trails/tree/main/CONTRIBUTING.md
[ParentContext]: https://gadiel-h.github.io/deep-trails/types/DeepIterate.ParentContext.html
[ChildContext]: https://gadiel-h.github.io/deep-trails/types/DeepIterate.ChildContext.html
[deepIterate]: https://gadiel-h.github.io/deep-trails/functions/deepIterate.html
[Control]: https://gadiel-h.github.io/deep-trails/types/DeepIterate.Control.html
[Control.setValue]: https://gadiel-h.github.io/deep-trails/types/DeepIterate.Control.html#setvalue
[Options]: https://gadiel-h.github.io/deep-trails/types/DeepIterate.Options.html
[VisitLog]: https://gadiel-h.github.io/deep-trails/types/DeepIterate.VisitLog.html
[PropertiesIterator]: https://gadiel-h.github.io/deep-trails/functions/iterate.PropertiesIterator.html
[PropertiesIterable]: https://gadiel-h.github.io/deep-trails/types/PropertiesIterable.html
[utils]: https://gadiel-h.github.io/deep-trails/modules/utils.html
