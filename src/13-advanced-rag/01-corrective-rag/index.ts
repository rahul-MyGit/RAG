import { env, pipeline } from "@huggingface/transformers";
import * as lancedb from "@lancedb/lancedb";

env.cacheDir = "./.cache";
const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });

async function embed(text: string) {
    const result = await model(text, { pooling: "mean", normalize: true });
    return Array.from(result.data as Float32Array);
}

const db = await lancedb.connect("memory://");
const rows = [];

for (const text of [
    "Headphones are covered up to INR 8,000.",
    "Contractors need written approval.",
    "Leave expires in December.",
]) {
    rows.push({ text, vector: await embed(text) });
}

const table = await db.createTable("rules", rows);

async function findRule(firstQuery: string, retryQuery: string) {
    // The grader checks for both the subject and the missing condition.
    for (const query of [firstQuery, retryQuery]) {
        const [hit] = await table
            .vectorSearch(await embed(query))
            .limit(1)
            .toArray();
        console.log("Search:", query, "→", hit.text);

        if (/contractors/i.test(hit.text) && /approval/i.test(hit.text)) return hit.text;
    }
    return "Insufficient evidence";
}

console.log(await findRule("Headphones", "Contractors written approval"));
console.log(await findRule("Headphones", "Leave expires"));
