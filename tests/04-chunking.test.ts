import { expect, test } from "bun:test";
test("04-chunking fixed-size", async () => {
    const proc = Bun.spawn(["bun", "run", "src/04-chunking/01-fixed-size/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("64");
}, 120000);
test("04-chunking overlapping", async () => {
    const proc = Bun.spawn(["bun", "run", "src/04-chunking/02-overlapping/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("40");
}, 120000);
test("04-chunking recursive", async () => {
    const proc = Bun.spawn(["bun", "run", "src/04-chunking/03-recursive/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Contractors");
}, 120000);
test("04-chunking sentence", async () => {
    const proc = Bun.spawn(["bun", "run", "src/04-chunking/04-sentence/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Contractors");
}, 120000);
test("04-chunking semantic", async () => {
    const proc = Bun.spawn(["bun", "run", "src/04-chunking/05-semantic/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Contractors");
}, 120000);
test("04-chunking hierarchical", async () => {
    const proc = Bun.spawn(["bun", "run", "src/04-chunking/06-hierarchical/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Parent:");
    expect(result).toContain("Contractors");
}, 120000);
