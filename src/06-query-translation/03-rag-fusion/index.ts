import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { env, pipeline } from "@huggingface/transformers";

const schema = z.strictObject({
    queries: z.array(z.string().trim().min(1)).length(3),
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
        max_tokens: 2048,
        system: instruction,
        output_config: { format: zodOutputFormat(schema) },
        messages: [{ role: "user", content: input }],
    });

    if (result.stop_reason !== "end_turn") {
        throw new Error("Claude stopped before completing the response (" + result.stop_reason + ").");
    }

    const text = result.content
        .map((b) => (b.type === "text" ? b.text : ""))
        .join("")
        .trim();

    if (!text) throw new Error("Claude returned no text.");
    return text;
}

// Generate the queries whose rankings will be combined.
const output = await respond(
    "Return three short search queries exploring different possible causes of the problem.",
    "Why is my Node API slow?",
    JSON.stringify({
        queries: ["Node.js event loop delays", "Slow database queries", "Memory pressure and garbage collection"],
    }),
);

const { queries } = schema.parse(JSON.parse(output));
console.log(queries.join("\n"));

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

const lists = [];

// Search each variation separately and keep its top two passages.
for (const query of queries) {
    const hits = await search(query);
    lists.push(hits.slice(0, 2).map((h) => h.text));
}

function fuse(lists: string[][]) {
    const scores = new Map<string, number>();

    // Ranks start at 1, while array positions start at 0.
    for (const list of lists) {
        list.forEach((text, i) => scores.set(text, (scores.get(text) ?? 0) + 1 / (60 + i + 1)));
    }

    return [...scores].sort((a, b) => b[1] - a[1]);
}

console.log(lists);
console.table(fuse(lists));
