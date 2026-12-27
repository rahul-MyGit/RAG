import { expect, test } from "bun:test";
import { search } from "../src/01-foundation/01-keyword-search";
import { rank } from "../src/01-foundation/02-embeddings";
import { compare } from "../src/01-foundation/03-similarity-metrics";

test("literal matching ignores case and rejects empty queries", () => {
    expect(search(" SPAIN ")).toEqual(["Spain trip budget"]);
    expect(search(" ")).toEqual([]);
    expect(search("accommodation")).toEqual([]);
});

test("semantic search finds accommodation without a literal match", async () => {
    const { matches, question } = await rank("accommodation");
    expect(question.length).toBe(384);
    expect(Math.hypot(...question)).toBeCloseTo(1);
    expect(matches[0].title).toBe("Hotel invoice for Barcelona");
}, 120000);

test("the three arrows illustrate different metrics", () => {
    const query = [3, 4];
    expect(compare(query, [6, 8]).cosine).toBe(1);
    expect(compare(query, [3, 3]).euclidean).toBe(1);
    expect(compare(query, [0, 15]).dot).toBe(60);
    expect(() => compare(query, [1])).toThrow("Dimensions");
    expect(() => compare(query, [0, 0])).toThrow("nonzero");
});
