import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import * as lancedb from "@lancedb/lancedb";
import { env, pipeline } from "@huggingface/transformers";

const filters = z.strictObject({
    department: z.enum(["engineering", "sales"]),
    after: z.number().int().min(2000).max(2100),
});

async function respond(instruction: string, input: string, example: string) {
    if (!Bun.argv.includes("--live")) {
        console.log("Offline example");
        return example;
    }

    // Only --live sends a request to Claude.
    const client = new Anthropic();
    const result = await client.messages.create({
        model: process.env.CLAUDE_MODEL || "claude-haiku-5-5",
        max_tokens: 400,
        system: instruction,
        messages: [{ role: "user", content: input }],
    });

    return result.content
        .map((b) => (b.type === "text" ? b.text : ""))
        .join("")
        .trim();
}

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

// Prepare the search input using a sample response or Claude.
const output = await respond(
    "Return JSON only with text for semantic search and filters containing department (engineering or sales) and after (exclusive year).",
    "Engineering remote work policies after 2025",
    '{"text":"remote work","filters":{"department":"engineering","after":2025}}',
);

// Validate the search text and filters before querying LanceDB.
const plan = z.strictObject({ text: z.string().min(1), filters }).parse(JSON.parse(output));
const { department, after } = plan.filters;

// Restrict eligible rows before selecting the nearest match.
const hits = await table
    .vectorSearch(await embed(plan.text))
    .where(`department = '${department}' AND year > ${after}`)
    .limit(1)
    .toArray();

console.log(
    plan,
    hits.map((row) => row.text),
);
