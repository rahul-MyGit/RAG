import { expect, test } from "bun:test";

test("11-context-optimization compression", async () => {
    const proc = Bun.spawn(["bun", "run", "src/11-context-optimization/01-compression/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain(
        "After: P1 Headphones are covered up to INR 8,000. Contractors need written approval.",
    );
}, 120000);

test("11-context-optimization deduplication", async () => {
    const proc = Bun.spawn(["bun", "run", "src/11-context-optimization/02-deduplication/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("P2, P3 Headphones");
    expect(output).toContain("P1 Headphones");
}, 120000);

test("11-context-optimization token-budgeting", async () => {
    const proc = Bun.spawn(["bun", "run", "src/11-context-optimization/03-token-budgeting/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("Skipped");
    expect(output).toContain("[P1]");
    expect(output).toContain("written approval");
}, 120000);
