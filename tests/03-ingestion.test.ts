import { expect, test } from "bun:test";
test("03-ingestion text", async () => {
    const proc = Bun.spawn(["bun", "run", "src/03-ingestion/01-text/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("8,000");
}, 120000);
test("03-ingestion pdf", async () => {
    const proc = Bun.spawn(["bun", "run", "src/03-ingestion/02-pdf/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Page 2");
    expect(result).toContain("8,000");
}, 120000);
test("03-ingestion markdown", async () => {
    const proc = Bun.spawn(["bun", "run", "src/03-ingestion/03-markdown/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Equipment");
}, 120000);
test("03-ingestion structured-data", async () => {
    const proc = Bun.spawn(["bun", "run", "src/03-ingestion/04-structured-data/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("8000");
}, 120000);
