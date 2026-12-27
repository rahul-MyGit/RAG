import * as lancedb from "@lancedb/lancedb";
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

const policies = (await Bun.file("data/company-policies/remote.json").json()) as {
    department: string;
    year: number;
    text: string;
}[];

const db = await lancedb.connect("memory://");
const rows = [];

// Store the policy text and metadata alongside its embedding.
for (const policy of policies) rows.push({ ...policy, vector: await embed(policy.text) });

const table = await db.createTable("policies", rows);

// Restrict eligible rows before selecting the nearest match.
const hits = await table
    .vectorSearch(await embed("remote work"))
    .where("department = 'sales'")
    .limit(1)
    .toArray();

console.log(hits.map((row) => row.text));
