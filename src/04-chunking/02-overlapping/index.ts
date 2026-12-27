const text = (await Bun.file("data/company-policies/handbook.txt").text()).trim();

// Advance 40 characters to keep 24 of each 64-character window.
for (let i = 0; i < text.length; i += 40) {
    console.log(i, JSON.stringify(text.slice(i, i + 64)));
    if (i + 64 >= text.length) break;
}
