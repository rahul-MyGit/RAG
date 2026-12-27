import Anthropic from "@anthropic-ai/sdk";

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

const questions = [
    "How much did I spend in Spain?",
    "What was my hotel experience in Barcelona?",
    "What about Spain?",
];
const examples = ["sql", "vector", "clarify"];

for (const [i, q] of questions.entries()) {
    const choice = await respond(
        "Return exactly sql for transaction totals, vector for descriptions, or clarify if unclear.",
        q,
        examples[i],
    );

    console.log(q, choice === "sql" || choice === "vector" ? choice : "clarify");
}
