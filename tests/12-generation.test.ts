import { expect, test } from "bun:test";

test("12-generation grounded-prompting", async () => {
    const proc = Bun.spawn(["bun", "run", "src/12-generation/01-grounded-prompting/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("No. Contractors");
    expect(output).toContain("[P2]");
}, 120000);

test("12-generation citations", async () => {
    const proc = Bun.spawn(["bun", "run", "src/12-generation/02-citations/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("P2 Verified quote");
    expect(output).toContain("P9 Missing source");
    expect(output).toContain("P1 Quote mismatch");
}, 120000);

test("12-generation structured-output", async () => {
    const proc = Bun.spawn(["bun", "run", "src/12-generation/03-structured-output/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("Supported");
    expect(output).toContain("8000");
}, 120000);

test("12-generation abstention", async () => {
    const proc = Bun.spawn(["bun", "run", "src/12-generation/04-abstention/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("Written approval required");
    expect(output).toContain("Unknown:");
    expect(output).toContain("Conflict:");
}, 120000);
