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

function tokens(text: string): string[] {
    return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

function bm25(query: string) {
    const corpus = docs.map(tokens);
    const average = corpus.reduce((s, row) => s + row.length, 0) / docs.length;
    const k1 = 1.2,
        b = 0.75;

    return corpus
        .map((row, i) => {
            let score = 0;

            for (const term of new Set(tokens(query))) {
                const frequency = row.filter((t) => t === term).length;
                const count = corpus.filter((r) => r.includes(term)).length;

                // Rare terms carry more weight. Longer passages get a length penalty.
                const rarity = Math.log(1 + (docs.length - count + 0.5) / (count + 0.5));
                const penalty = k1 * (1 - b + (b * row.length) / average);

                score += (rarity * frequency * (k1 + 1)) / (frequency + penalty);
            }

            return { text: docs[i], score };
        })
        .filter((hit) => hit.score > 0)
        .sort((a, b) => b.score - a.score);
}

function fuse(lists: string[][]) {
    const scores = new Map<string, number>();

    // Ranks start at 1, while array positions start at 0.
    for (const list of lists) {
        list.forEach((text, i) => scores.set(text, (scores.get(text) ?? 0) + 1 / (60 + i + 1)));
    }

    return [...scores].sort((a, b) => b[1] - a[1]);
}

const question = "PostgreSQL ECONNREFUSED on port 5432";

const dense = (await search(question)).slice(0, 3);
const lexical = bm25(question).slice(0, 3);

// Combine rank positions because the two score scales differ.
console.table(fuse([dense, lexical].map((rows) => rows.map((row) => row.text))));
