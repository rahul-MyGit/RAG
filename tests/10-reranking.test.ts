import { expect, test } from "bun:test";
test("10-reranking cross-encoder", async () => {
    const proc = Bun.spawn(["bun", "run", "src/10-reranking/01-cross-encoder/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("First: PostgreSQL");
}, 120000);
test("10-reranking llm-reranking", async () => {
    const proc = Bun.spawn(["bun", "run", "src/10-reranking/02-llm-reranking/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("First: PostgreSQL");
}, 120000);
