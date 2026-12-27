import { expect, test } from "bun:test";

test("14-evaluation retrieval-metrics", async () => {
    const proc = Bun.spawn(["bun", "run", "src/14-evaluation/01-retrieval-metrics/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("0.666");
    expect(output).toContain("0.703");
    expect(output).toContain("hit: 0");
}, 120000);

test("14-evaluation generation-metrics", async () => {
    const proc = Bun.spawn(["bun", "run", "src/14-evaluation/02-generation-metrics/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("citationMatches: false");
    expect(output).toContain("Abstention accuracy 0.5");
}, 120000);

test("14-evaluation comparison", async () => {
    const proc = Bun.spawn(["bun", "run", "src/14-evaluation/03-comparison/index.ts"], {
        stdout: "pipe",
        stderr: "inherit",
    });
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(output).toContain("literal");
    expect(output).toContain("dense");
    expect(output).toContain('meanRecall: "0.889"');
    expect(output).toContain('mrr: "1.000"');
}, 120000);
