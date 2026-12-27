const text = (await Bun.file("data/company-policies/handbook.txt").text()).trim();
const parents = text.split("\n\n");
const children = parents.flatMap((p, id) =>
    p
        .split("\n")
        .slice(1)
        .map((sentence) => ({ id, sentence })),
);
const match = children.find((c) => c.sentence.includes("headphone"));
if (match) console.log(match.sentence, "\nParent:", parents[match.id]);
