const sources = new Map([
    ["P1", "Limit is INR 8,000"],
    ["P2", "Approval required"],
]);
const expected = "Approval required";

for (const sample of [
    { topic: "approval", answer: expected, id: "P2" },
    { topic: "approval", answer: expected, id: "P1" },
    { topic: "price", answer: "Limit is INR 8,000", id: "P1" },
    { topic: "approval", answer: "Approval waived", id: "P2" },
]) {
    console.log(sample, {
        relevant: sample.topic === "approval",
        correct: sample.answer === expected,
        faithful: [...sources.values()].includes(sample.answer),
        citationMatches: sources.get(sample.id) === sample.answer,
    });
}

// The first question has evidence. The second is unanswerable.
const expectedAbstention = [false, true];
const observedAbstention = [false, false];
const correct = expectedAbstention.filter((value, i) => value === observedAbstention[i]);
console.log("Abstention accuracy", correct.length / expectedAbstention.length);
