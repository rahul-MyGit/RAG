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

const reports = (await Bun.file("data/company-policies/reports.json").json()) as {
    id: string;
    name: string;
    year: number;
    summary: string;
    text: string;
}[];

async function search(query: string, represent: (r: (typeof reports)[number]) => string) {
    const question = await embed(query);

    const results = [];

    // Score the searchable representation and return the original evidence.
    for (const report of reports) {
        const key = represent(report);
        results.push({
            id: report.id,
            key,
            score: similarity(question, await embed(key)),
            evidence: report.text,
        });
    }

    console.table(results.sort((a, b) => b.score - a.score));
}

await search("Fieldnote revenue 2026", (r) => r.text);

// Repeat the query after restoring the company and year.
await search("Fieldnote revenue 2026", (r) => r.name + " " + r.year + " " + r.text);
