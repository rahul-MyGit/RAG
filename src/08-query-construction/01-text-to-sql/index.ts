import Anthropic from "@anthropic-ai/sdk";
import { Database } from "bun:sqlite";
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

const answer = await respond(
    'Return only JSON with operation "sum" or "count" and country "Spain" or "Japan".',
    "How much did I spend in Spain?",
    '{"operation":"sum","country":"Spain"}',
);

// Validate the model output before choosing a database operation.
const request = z
    .strictObject({ operation: z.enum(["sum", "count"]), country: z.enum(["Spain", "Japan"]) })
    .parse(JSON.parse(answer));

const db = new Database(":memory:");
db.exec(
    "CREATE TABLE expenses(country TEXT, amount INTEGER); INSERT INTO expenses VALUES ('Spain',80000),('Spain',140000),('Japan',12000); PRAGMA query_only=ON;",
);

// Choose a fixed SQL template and bind the country separately.
const sql =
    request.operation === "sum"
        ? "SELECT SUM(amount) AS total FROM expenses WHERE country = ?"
        : "SELECT COUNT(*) AS count FROM expenses WHERE country = ?";

console.log(sql, request.country, db.query(sql).get(request.country));
db.close();
