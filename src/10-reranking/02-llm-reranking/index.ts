import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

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

const docs = (await Bun.file("data/technical-docs/search.json").json()) as string[];
const question = "How do I fix PostgreSQL ECONNREFUSED on port 5432?";
const candidates = [docs[1], docs[3], docs[0]];

console.log("Before", candidates);

const order = await respond(
    "Rank these passages by how directly they answer the question. Return only a JSON array of all zero-based indices, best first.",
    JSON.stringify({ question, candidates }),
    "[2,0,1]",
);

// Require every candidate index exactly once.
const indices = z
    .array(
        z
            .number()
            .int()
            .min(0)
            .max(candidates.length - 1),
    )
    .length(candidates.length)
    .refine((ids) => new Set(ids).size === ids.length)
    .parse(JSON.parse(order));

const ranked = indices.map((i) => candidates[i]);

console.log("After", ranked);
console.log("First:", ranked[0]);
