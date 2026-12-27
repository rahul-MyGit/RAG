import { expect, test } from "bun:test";
import Anthropic from "@anthropic-ai/sdk";
import * as lancedb from "@lancedb/lancedb";
import { buildIndex, buildPrompt, generate, retrieve } from "../src/02-naive-rag/04-complete-pipeline";

const question = "What was my budget for Spain and how much did I actually spend?";

test("reindexing preserves six rows and top two misses the hotel", async () => {
    const db = await lancedb.connect("memory://");
    await buildIndex(db);
    const table = await buildIndex(db);
    expect(await table.countRows()).toBe(6);

    const hits = await retrieve(table, question, 3);
    expect(hits.map(hit => hit.filename)).toEqual([
        "spain-budget.txt", "spain-expenses.txt", "spain-hotel.txt"
    ]);
    const prompt = buildPrompt(question, hits);
    expect(prompt).toContain("₹2,00,000");
    expect(prompt).toContain("₹1,40,000");
    expect(prompt).toContain("₹80,000");
    expect(prompt).not.toContain("Tokyo");

    const two = await retrieve(table, question, 2);
    expect(two).toEqual(hits.slice(0, 2));
    expect(buildPrompt(question, two)).not.toContain("₹80,000");
    await expect(retrieve(table, " ", 3)).rejects.toThrow("question");
    await expect(retrieve(table, question, 0)).rejects.toThrow("positive integer");
}, 30000);

test("Claude receives the question, attributed evidence and a missing-data rule", async () => {
    const prompt = buildPrompt(question, [{ filename: "hotel.txt", content: "Hotel cost ₹80,000." }]);
    const client = new Anthropic({
        apiKey: "test",
        maxRetries: 0,
        fetch: async (input, init) => {
            const request = new Request(input, init);
            const body = await request.json();
            expect(body.messages[0].content).toContain(question);
            expect(body.messages[0].content).toContain("[hotel.txt]\nHotel cost ₹80,000.");
            expect(body.system).toContain("subtotal");
            return Response.json({ content: [{ type: "text", text: "Mock answer" }] });
        }
    });
    expect(await generate(prompt, client)).toBe("Mock answer");
});
