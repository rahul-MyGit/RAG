import { env, pipeline } from "@huggingface/transformers";
import { records } from "../01-keyword-search";
import { compare } from "../03-similarity-metrics";

env.cacheDir = "./.cache";

export async function rank(query: string) {
    const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
        dtype: "q8"
    });

    async function embed(text: string) {
        const output = await model(text, { pooling: "mean", normalize: true });
        return Array.from(output.data as Float32Array);
    }

    const question = await embed(query);
    const matches = [];
    for (const title of records) {
        const vector = await embed(title);
        matches.push({ title, score: compare(question, vector).cosine });
    }

    return { question, matches: matches.sort((a, b) => b.score - a.score) };
}

if (import.meta.main) {
    const query = "accommodation";
    const { question, matches } = await rank(query);
    console.log(query, question.length, "dimensions", question.slice(0, 4));
    console.table(matches.map(({ title, score }) => ({ title, cosine: score.toFixed(3) })));
}
