const question = "Can a contractor claim INR 8,000 for headphones without approval?";
const sources = { P1: "Headphones are covered up to INR 8,000.", P2: "Contractors need written approval." };

const records = new Map(Object.entries(sources));
const claims = [
    { id: "P2", quote: sources.P2 },
    { id: "P9", quote: sources.P1 },
    { id: "P1", quote: sources.P2 },
];

console.log(question);

for (const claim of claims) {
    const text = records.get(claim.id);
    if (!text) {
        console.log(claim.id, "Missing source");
        continue;
    }

    console.log(claim.id, text.includes(claim.quote) ? "Verified quote" : "Quote mismatch");
}
