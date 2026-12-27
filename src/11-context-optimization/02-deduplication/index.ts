const hits = [
    {
        id: "P1",
        text: "Headphones are covered up to INR 8,000. Contractors need written approval. Lunch starts at noon.",
    },
    { id: "P2", text: "Headphones are covered up to INR 8,000. Contractors need written approval." },
    { id: "P3", text: "  Headphones are covered up to INR 8,000.   Contractors need written approval." },
    { id: "P4", text: "Leave expires in December." },
];

const groups = new Map<string, string[]>();

for (const hit of hits) {
    const key = hit.text.trim().replace(/\s+/g, " ");
    const sources = groups.get(key) ?? [];
    groups.set(key, [...sources, hit.id]);
}

for (const [text, ids] of groups) console.log(ids.join(", "), text);
