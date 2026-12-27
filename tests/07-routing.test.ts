import { expect, test } from "bun:test";
test("07-routing logical", async () => {
    const proc = Bun.spawn(["bun", "run", "src/07-routing/01-logical/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("sql");
    expect(result).toContain("vector");
    expect(result).toContain("clarify");
}, 120000);
test("07-routing semantic", async () => {
    const proc = Bun.spawn(["bun", "run", "src/07-routing/02-semantic/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("sqlScore");
    expect(result).toContain("vectorScore");
}, 120000);
