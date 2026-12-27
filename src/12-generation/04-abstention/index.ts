function decide(rules: boolean[]) {
    if (!rules.length) return "Unknown: approval policy missing";
    if (new Set(rules).size > 1) return "Conflict: ask the policy owner";

    return rules[0] ? "Written approval required" : "Approval waived";
}

for (const rules of [[true], [], [true, false]]) console.log(decide(rules));
