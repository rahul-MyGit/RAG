const text = (await Bun.file("data/company-policies/handbook.txt").text()).trim();

for (let i = 0; i < text.length; i += 64) console.log(i, JSON.stringify(text.slice(i, i + 64)));
