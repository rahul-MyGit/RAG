import { expect, test } from "bun:test";
test("08-query-construction text-to-sql", async () => {
    const proc = Bun.spawn(["bun", "run", "src/08-query-construction/01-text-to-sql/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("220000");
}, 120000);
test("08-query-construction self-query", async () => {
    const proc = Bun.spawn(["bun", "run", "src/08-query-construction/02-self-query/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("three days");
}, 120000);
test("08-query-construction structured-filters", async () => {
    const proc = Bun.spawn(["bun", "run", "src/08-query-construction/03-structured-filters/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const result = await new Response(proc.stdout).text();
    expect(await proc.exited).toBe(0);
    expect(result).toContain("accepted");
    expect(result).toContain("rejected");
}, 120000);
