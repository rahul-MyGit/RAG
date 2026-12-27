const text = (await Bun.file("data/company-policies/handbook.txt").text()).trim();

function split(value: string, level = 0): string[] {
    if (value.length <= 120) return [value];

    // Try a finer boundary only when the current piece is too long.
    const separator = ["\n\n", "\n", ". ", " "][level];
    if (!separator) return value.match(/[\s\S]{1,120}/g) ?? [];

    const parts = value.split(separator);
    return parts.flatMap((part, i) => split(part + (i < parts.length - 1 ? separator : ""), level + 1));
}

console.table(split(text));
