import { readdir } from "node:fs/promises";
import { env, pipeline } from "@huggingface/transformers";
import * as lancedb from "@lancedb/lancedb";

env.cacheDir = "./.cache";
const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
    dtype: "q8"
});

async function embed(text: string) {
    const output = await model(text, { pooling: "mean", normalize: true });
    return Array.from(output.data as Float32Array);
}

export async function buildIndex(db: lancedb.Connection) {
    const files = await readdir("data/travel");
    const rows = [];
    for (const filename of files.sort()) {
        if (!filename.endsWith(".txt")) continue;
        const content = (await Bun.file("data/travel/" + filename).text()).trim();
        if (!content) continue;

        const vector = await embed(content);
        rows.push({ filename, content, vector });
    }

    if (!rows.length) throw new Error("No travel documents found");
    const exists = (await db.tableNames()).includes("travel");
    return db.createTable("travel", rows, { mode: exists ? "overwrite" : "create" });
}

if (import.meta.main) {
    const db = await lancedb.connect(".rag-db/naive");
    const table = await buildIndex(db);
    const rows = await table.query().toArray();
    console.table(rows.map(row => ({ filename: row.filename, dimensions: row.vector.length })));
}
