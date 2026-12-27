const parents = (await Bun.file("data/company-policies/handbook.txt").text()).split("\n\n");
const children = parents.flatMap((p, id) => p.split("\n").map((text) => ({ id, text })));
const hit = children.find((c) => c.text.includes("headphone"));
if (hit) console.log(hit.text, parents[hit.id]);
