import { env, AutoTokenizer } from "@huggingface/transformers";

const hits = [
    {
        id: "P1",
        text: "Headphones are covered up to INR 8,000. Contractors need written approval. Lunch starts at noon.",
    },
    { id: "P2", text: "Headphones are covered up to INR 8,000. Contractors need written approval." },
    { id: "P3", text: "  Headphones are covered up to INR 8,000.   Contractors need written approval." },
    { id: "P4", text: "Leave expires in December." },
];

env.cacheDir = "./.cache";
const tokenizer = await AutoTokenizer.from_pretrained("Xenova/all-MiniLM-L6-v2");
const budget = 48;
let context = "";

for (const hit of hits) {
    const candidate = context + "[" + hit.id + "] " + hit.text + "\n";
    const count = tokenizer.encode(candidate).length;

    // Admit or skip a whole passage, including its source.
    if (count > budget) {
        console.log("Skipped", hit.id);
        continue;
    }
    context = candidate;
}

console.log(context);
console.log("Tokens used:", tokenizer.encode(context).length);
