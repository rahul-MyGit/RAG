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
const q = await embed("Database connection problems");
const vectors: { text: string; v: number[] }[] = [];

// Repeat the first passage to see how diversity affects duplicates.
for (const text of [...docs, docs[0]]) vectors.push({ text, v: await embed(text) });

for (const weight of [1, 0.4]) {
    const remaining = [...vectors];
    const selected: typeof vectors = [];

    function score(v: number[]) {
        const redundancy = Math.max(0, ...selected.map((hit) => similarity(v, hit.v)));
        return weight * similarity(q, v) - (1 - weight) * redundancy;
    }

    // Recompute redundancy after each selection.
    while (selected.length < 3) {
        remaining.sort((a, b) => score(b.v) - score(a.v));
        selected.push(remaining.shift()!);
    }

    console.log(
        weight,
        selected.map((hit) => hit.text),
    );
}
