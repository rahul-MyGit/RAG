import { expect, test } from "bun:test";
test("05-indexing dense-embeddings", async () => {
    const proc = Bun.spawn(["bun", "run", "src/05-indexing/01-dense-embeddings/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("F26");
    expect(result).toContain("N26");
}, 120000);
test("05-indexing metadata", async () => {
    const proc = Bun.spawn(["bun", "run", "src/05-indexing/02-metadata/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("F26");
}, 120000);
test("05-indexing multi-representation", async () => {
    const proc = Bun.spawn(["bun", "run", "src/05-indexing/03-multi-representation/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("earnings");
}, 120000);
test("05-indexing contextual-retrieval", async () => {
    const proc = Bun.spawn(["bun", "run", "src/05-indexing/04-contextual-retrieval/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("Fieldnote 2026");
}, 120000);
