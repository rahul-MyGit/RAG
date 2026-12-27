import { env, pipeline } from "@huggingface/transformers";

env.cacheDir = "./.cache";
const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
    dtype: "q8"
});

async function embed(text: string) {
    const output = await model(text, { pooling: "mean", normalize: true });
    return Array.from(output.data as Float32Array);
}

const records = [
    "Spain trip budget",
    "Hotel invoice for Barcelona",
    "Other travel expenses in Madrid",
    "Train tickets for Tokyo"
];

function dotProduct(a: number[], b: number[]) {
    if (a.length !== b.length) throw new Error("Dimensions must match");

    let sum = 0;
    for (let i = 0; i < a.length; i++) {
        sum += a[i] * b[i];
    }
    return sum;
}

function cosineSimilarity(a: number[], b: number[]) {
    const dot = dotProduct(a, b);
    const lengthA = Math.hypot(...a);
    const lengthB = Math.hypot(...b);
    if (!lengthA || !lengthB) throw new Error("Cosine needs two nonzero vectors");

    return dot / (lengthA * lengthB);
}

const documents: { title: string; vector: number[] }[] = [];
for (const title of records) {
    documents.push({ title, vector: await embed(title) });
}

export async function rank(query: string) {
    if (!query.trim()) return [];

    const question = await embed(query.trim());
    const matches = documents.map(({ title, vector }) => ({
        title,
        score: cosineSimilarity(question, vector)
    }));
    return matches.sort((a, b) => b.score - a.score);
}

if (import.meta.main) {
    const query = "accommodation";
    const matches = await rank(query);
    console.table(matches.map(({ title, score }) => ({ title, cosine: score.toFixed(3) })));
}
