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

const docs = (await Bun.file("data/technical-docs/search.json").json()) as string[];

async function search(query: string) {
    const q = await embed(query);
    const hits = [];

    // Embed each passage and compare it with the question.
    for (const text of docs) hits.push({ text, score: similarity(q, await embed(text)) });

    return hits.sort((a, b) => b.score - a.score);
}

const question = "PostgreSQL ECONNREFUSED on port 5432";

console.table(await search(question));
