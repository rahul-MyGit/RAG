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

type Passage = { filename: string; content: string };

export async function retrieve(table: lancedb.Table, question: string, k: number): Promise<Passage[]> {
    if (!question.trim()) throw new Error("Enter a question");
    if (!Number.isInteger(k) || k < 1) throw new Error("k must be a positive integer");

    const query = await embed(question);
    const hits = await table.vectorSearch(query)
        .distanceType("cosine")
        .limit(k)
        .select(["filename", "content", "_distance"])
        .toArray();

    return hits.map(hit => ({ filename: hit.filename, content: hit.content }));
}

if (import.meta.main) {
    const question = "What was my budget for Spain and how much did I actually spend?";
    const k = 3;
    const db = await lancedb.connect(".rag-db/naive");
    const table = (await db.tableNames()).includes("travel")
        ? await db.openTable("travel")
        : await buildIndex(db);

    const passages = await retrieve(table, question, k);
    console.table(passages.map((p, i) => ({ rank: i + 1, filename: p.filename })));
}
