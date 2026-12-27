const hits = [
    {
        id: "P1",
        text: "Headphones are covered up to INR 8,000. Contractors need written approval. Lunch starts at noon.",
    },
    { id: "P2", text: "Headphones are covered up to INR 8,000. Contractors need written approval." },
    { id: "P3", text: "  Headphones are covered up to INR 8,000.   Contractors need written approval." },
    { id: "P4", text: "Leave expires in December." },
];

const passage = hits[0];
const sentences = passage.text.split(/(?<=\.)\s+/);

// Keep the qualification alongside the allowance.
const evidence = sentences.filter((sentence) => /headphones|contractors/i.test(sentence));

console.log("Before:", passage.text);
console.log("After:", passage.id, evidence.join(" "));
