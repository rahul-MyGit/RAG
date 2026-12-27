import { expect, test } from "bun:test";

test("15-production-rag incremental-indexing", async () => {
    const proc = Bun.spawn(["bun", "run", "src/15-production-rag/01-incremental-indexing/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("Changed rows 2");
    expect(output).toContain("Repeat writes 0");
    expect(output).toContain("Matches rebuild true");
    expect(output).toContain("Travel removed true");
    expect(output).toContain("INR 10,000");
}, 120000);

test("15-production-rag caching", async () => {
    const proc = Bun.spawn(["bun", "run", "src/15-production-rag/02-caching/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("Cold start → Headphones limit: INR 8,000");
    expect(output).toContain("Answer hit → Headphones limit: INR 8,000");
    expect(output).toContain("Vector hit → Headphones limit: INR 10,000");
}, 120000);

test("15-production-rag complete-pipeline", async () => {
    const proc = Bun.spawn(["bun", "run", "src/15-production-rag/03-complete-pipeline/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("Before Headphones limit: INR 8,000");
    expect(output).toContain("After Headphones limit: INR 10,000");
    expect(output).toContain("Other tenant Headphones limit: INR 5,000");
    expect(output).toContain("INR 10,000 [headphones]");
}, 120000);
