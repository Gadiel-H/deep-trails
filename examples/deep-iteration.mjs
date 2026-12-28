// @ts-check
"use strict";

import { deepIterate } from "deep-trails";
import { toSimpleString, toPathString, isNoFnObject } from "deep-trails/utils";

const data = {
    config: {
        mode: "automatic",

        retries: 3,

        flags: ["safe", { name: "debug", enabled: true }],

        // @ts-ignore
        options: new Map([
            ["logLevel", "verbose"],

            ["cache", false]
        ])
    },

    data: new Set(["item1", "item2", [9, 5], null, { type: "custom" }]),

    metadata: {
        timestamp: new Date(),

        valid: true
    },

    circular: {}
};

data.circular = data;

let calls = 0;
console.log(toSimpleString(data));

deepIterate(
    data,
    function (child, parent, control) {
        calls += 1;

        // Data about the current node.
        const { key, depth, index } = child;
        let value = child.value;

        const ident = "    ".repeat(depth);
        const keyStr = toPathString([key]);

        // The log of visited parent nodes
        const { visitLog: log } = this;

        if (!(log instanceof Map)) {
            console.error("Expected a Map instance as visit log, but got", log);
            control.finish = true;
            return;
        }

        // ===== Controling the traverse =====
        {
            // Iterating only nodes that do not exceed a specific depth
            control.skipNode = depth >= 5;

            // Stop iterating about the parent in the tenth child.
            control.stopParent = index === 10;

            // Finishing the traverse if a lot of nodes were found
            control.finish = calls > 10_000;

            // Mutating the parent object and the child's context
            if (value instanceof Set) {
                const newValue = Array.from(value);
                const result = control.setValue(newValue);

                if (!result.ok) {
                    console.error(`\n${ident}FAILED TO CHANGE: ${result.errorCode}`);
                } else {
                    console.log(`\n${ident}VALUE CHANGED FOR ${keyStr}`);
                    value = newValue;
                }
            }
        }

        // Getting ancestral values
        if (depth >= 4) {
            const _parent = child.parentValue;
            const grandparent = parent.parentValue;
            const greatGrandparent = log.get(grandparent || {})?.at(-1)?.parentValue;
            const greatGreatGrandparent = log.get(greatGrandparent || {})?.at(-1)?.parentValue;
        }

        // Checking circular references
        if (isNoFnObject(value) && log.has(value)) {
            const { path, visits } = log.get(value)?.at(-1) || {};
            console.log(`\n${ident}# CIRCULAR REFERENCE ${visits} TO ${path || "THE ROOT"}`);
        }

        // Printing a tree on the console
        console.log(`${ident}${keyStr} = ${toSimpleString(value)}`);
    },
    {
        visitLogType: "map",
        pathType: "string",
        onCircular: "skip-node"
    }
);

console.log("\nTotal callback calls: " + calls);
