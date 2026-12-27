const index = new Map([
    ["headphones", "INR 8,000"],
    ["travel", "Expired allowance"],
    ["leave", "20 days"],
]);

// A stable ID makes repeated delivery of the same record harmless.
const snapshot = new Map([
    ["headphones", "INR 10,000"],
    ["leave", "20 days"],
    ["headphones", "INR 10,000"],
]);

function sync(current: Map<string, string>, incoming: Map<string, string>) {
    let writes = 0;

    for (const [id, text] of incoming) {
        if (current.get(id) === text) continue;

        current.set(id, text);
        writes++;
    }

    // Only infer deletions when the snapshot contains every active ID.
    for (const id of current.keys()) {
        if (incoming.has(id)) continue;

        current.delete(id);
        writes++;
    }

    return writes;
}

const rebuilt = new Map(snapshot);

console.log("Changed rows", sync(index, snapshot));
console.log("Repeat writes", sync(index, snapshot));

const same = index.size === rebuilt.size && [...rebuilt].every(([id, text]) => index.get(id) === text);
console.log("Matches rebuild", same);
console.log("Travel removed", !index.has("travel"));
console.log("Current limit", index.get("headphones"));
