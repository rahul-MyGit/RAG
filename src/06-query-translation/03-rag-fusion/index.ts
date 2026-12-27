import Anthropic from "@anthropic-ai/sdk";
import { env, pipeline } from "@huggingface/transformers";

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

// Generate the queries whose rankings will be combined.
const output = await respond(
    "Give three search queries, one per line. No bullets.",
    "Why is my Node API slow?",
    "Node.js event loop delays\nSlow database queries\nMemory pressure and garbage collection",
);

console.log(output);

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
for (const query of output.split("\n").filter(Boolean).slice(0, 3)) {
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
