import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { Database } from "bun:sqlite";
import { z } from "zod";

const schema = z.strictObject({
    operation: z.enum(["sum", "count"]),
    country: z.enum(["Spain", "Japan"]),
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

const answer = await respond(
    'Return only JSON with operation "sum" or "count" and country "Spain" or "Japan".',
    "How much did I spend in Spain?",
    '{"operation":"sum","country":"Spain"}',
);

// Validate the model output before choosing a database operation.
const request = schema.parse(JSON.parse(answer));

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
