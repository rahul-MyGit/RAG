import { expect, test } from "bun:test";
test("09-retrieval dense", async () => {
    const proc = Bun.spawn(["bun", "run", "src/09-retrieval/01-dense/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("ECONNREFUSED");
}, 120000);
test("09-retrieval bm25", async () => {
    const proc = Bun.spawn(["bun", "run", "src/09-retrieval/02-bm25/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("ECONNREFUSED");
}, 120000);
test("09-retrieval hybrid", async () => {
    const proc = Bun.spawn(["bun", "run", "src/09-retrieval/03-hybrid/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("ECONNREFUSED");
}, 120000);
test("09-retrieval metadata-filtering", async () => {
    const proc = Bun.spawn(["bun", "run", "src/09-retrieval/04-metadata-filtering/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("manager approval");
}, 120000);
test("09-retrieval mmr", async () => {
    const proc = Bun.spawn(["bun", "run", "src/09-retrieval/05-mmr/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("0.4");
}, 120000);
test("09-retrieval parent-document", async () => {
    const proc = Bun.spawn(["bun", "run", "src/09-retrieval/06-parent-document/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Contractors");
}, 120000);
test("09-retrieval similarity-threshold", async () => {
    const proc = Bun.spawn(["bun", "run", "src/09-retrieval/07-similarity-threshold/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("basil");
}, 120000);
