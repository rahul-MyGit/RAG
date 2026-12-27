import { expect, test } from "bun:test";

test("13-advanced-rag corrective-rag", async () => {
    const proc = Bun.spawn(["bun", "run", "src/13-advanced-rag/01-corrective-rag/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("Search: Headphones");
    expect(output).toContain("Contractors need written approval");
    expect(output).toContain("Insufficient evidence");
}, 120000);

test("13-advanced-rag agentic-rag", async () => {
    const proc = Bun.spawn(["bun", "run", "src/13-advanced-rag/02-agentic-rag/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("spainTotal");
    expect(output).toContain("220000");
    expect(output).toContain("spain-budget");
    expect(output).toContain("20,000");
}, 120000);
