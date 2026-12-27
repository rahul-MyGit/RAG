import { expect, test } from "bun:test";
import { search } from "../src/01-foundation/01-keyword-search";
import { embed } from "../src/01-foundation/02-embeddings";
import { rank } from "../src/01-foundation/04-semantic-search";
import { cosineSimilarity, dotProduct, euclideanDistance } from "../src/01-foundation/03-similarity-metrics";

test("literal matching ignores case and rejects empty queries", () => {
    expect(search(" SPAIN ")).toEqual(["Spain trip budget"]);
    expect(search(" ")).toEqual([]);
    expect(search("accommodation")).toEqual([]);
});

test("short and long inputs produce 384 coordinates", async () => {
    for (const text of ["accommodation", "Hotel invoice for Barcelona"]) {
        const vector = await embed(text);
        expect(vector.length).toBe(384);
        expect(Math.hypot(...vector)).toBeCloseTo(1);
    }
});

test("each metric measures a different property", () => {
    const query = [3, 4];
    expect(euclideanDistance(query, [3, 3])).toBe(1);
    expect(dotProduct(query, [0, 15])).toBe(60);
    expect(cosineSimilarity(query, [6, 8])).toBeCloseTo(1);
    expect(cosineSimilarity(query, [-3, -4])).toBeCloseTo(-1);
    expect(euclideanDistance(query, [0, 0])).toBe(5);
    expect(dotProduct(query, [0, 0])).toBe(0);
    expect(() => cosineSimilarity(query, [0, 0])).toThrow("nonzero");
    for (const metric of [euclideanDistance, dotProduct, cosineSimilarity]) {
        expect(() => metric(query, [1])).toThrow("Dimensions");
    }
});

test("semantic search ranks paraphrases and skips blank queries", async () => {
    expect(await rank(" ")).toEqual([]);
    expect((await rank("accommodation"))[0].title).toBe("Hotel invoice for Barcelona");
    expect((await rank("rail travel"))[0].title).toBe("Train tickets for Tokyo");
});
