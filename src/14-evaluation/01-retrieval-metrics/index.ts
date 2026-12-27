function evaluate(ranking: string[], relevant: string[], k: number) {
    const gains = ranking.slice(0, k).map((id) => Number(relevant.includes(id)));
    const found = gains.reduce((sum, value) => sum + value, 0);
    const first = gains.indexOf(1);

    // Give earlier hits more credit and compare with a perfect ordering.
    const discount = (i: number) => 1 / Math.log2(i + 2);
    const dcg = gains.reduce((sum, gain, i) => sum + gain * discount(i), 0);
    const ideal = relevant.slice(0, k).reduce((sum, _, i) => sum + discount(i), 0);

    return {
        precision: found / k,
        recall: found / relevant.length,
        hit: Number(found > 0),
        reciprocalRank: first < 0 ? 0 : 1 / (first + 1),
        ndcg: dcg / ideal,
    };
}
console.log(evaluate(["A", "D", "B"], ["A", "B", "C"], 3));
console.log(evaluate(["X", "Y", "Z"], ["A"], 3));
