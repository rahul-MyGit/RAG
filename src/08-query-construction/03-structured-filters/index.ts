import { z } from "zod";

const filters = z.strictObject({
    department: z.enum(["engineering", "sales"]),
    after: z.number().int().min(2000).max(2100),
});

for (const candidate of [
    { department: "sales", after: 2025 },
    { department: "unknown", after: 2026 },
    { department: "engineering", after: "2026" },
    { department: "sales", after: 2025, owner: "someone" },
])
    console.log(candidate, filters.safeParse(candidate).success ? "accepted" : "rejected");
