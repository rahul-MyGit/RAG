import { env, pipeline } from "@huggingface/transformers";

env.cacheDir = "./.cache";
const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });

async function embed(text: string) {
    const result = await model(text, { pooling: "mean", normalize: true });
    return Array.from(result.data as Float32Array);
}

function similarity(a: number[], b: number[]) {
    return a.reduce((sum, x, i) => sum + x * b[i], 0);
}

const questions = [
    "How much did I spend in Spain?",
    "What was my hotel experience in Barcelona?",
    "What about Spain?",
];

// Represent each destination with a sample request.
const sql = await embed("How much did I spend in total on my trip? Count transactions and sum expenses.");
const vector = await embed("What was my experience at the hotel? Find travel reviews and complaints.");

for (const q of questions) {
    const v = await embed(q);
    const a = similarity(v, sql),
        b = similarity(v, vector);

    // Ask for clarification when both scores are low or too close.
    const route = Math.max(a, b) < 0.3 || Math.abs(a - b) < 0.1 ? "clarify" : a > b ? "sql" : "vector";

    console.log(q, { sqlScore: a, vectorScore: b, route });
}
