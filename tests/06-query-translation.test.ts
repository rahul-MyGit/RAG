import { expect, test } from "bun:test";
test("06-query-translation rewriting", async () => {
    const proc = Bun.spawn(["bun", "run", "src/06-query-translation/01-rewriting/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("PostgreSQL");
}, 120000);
test("06-query-translation multi-query", async () => {
    const proc = Bun.spawn(["bun", "run", "src/06-query-translation/02-multi-query/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("memory");
}, 120000);
test("06-query-translation rag-fusion", async () => {
    const proc = Bun.spawn(["bun", "run", "src/06-query-translation/03-rag-fusion/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("event loop");
}, 120000);
test("06-query-translation decomposition", async () => {
    const proc = Bun.spawn(["bun", "run", "src/06-query-translation/04-decomposition/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("queries");
}, 120000);
test("06-query-translation hyde", async () => {
    const proc = Bun.spawn(["bun", "run", "src/06-query-translation/05-hyde/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Evidence:");
}, 120000);
test("06-query-translation conversational", async () => {
    const proc = Bun.spawn(["bun", "run", "src/06-query-translation/06-conversational/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Japan?");
}, 120000);
