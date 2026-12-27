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

// Resolve the follow-up using the previous question.
const output = await respond(
    "Rewrite the last turn as one standalone question.",
    "How much did I spend in Spain?\\nWhat about Japan?",
    "How much did I spend in Japan?",
);

console.log(output);
