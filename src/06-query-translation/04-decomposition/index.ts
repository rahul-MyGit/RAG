import Anthropic from "@anthropic-ai/sdk";
async function respond(instruction: string, input: string, example: string) {
    if (!Bun.argv.includes("--live")) {
        console.log("Offline example");
        return example;
    }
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
const output = await respond(
    "Split into atomic questions, one per line.",
    "How do blocked event loops and database queries affect latency?",
    "What happens when the event loop blocks?\nHow do slow database queries affect requests?",
);
console.log(output);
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
    for (const text of docs) hits.push({ text, score: similarity(q, await embed(text)) });
    return hits.sort((a, b) => b.score - a.score);
}
for (const q of output.split("\n").slice(0, 4)) console.log(q, (await search(q))[0]);
