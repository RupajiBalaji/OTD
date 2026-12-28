import "../src/config/env";
import mongoose from "mongoose";
import FashionTrend from "../src/models/FashionTrend";

async function seedTrends(): Promise<void> {
    await mongoose.connect(process.env.MONGODB_URI!);
    try {
        const defaults = [
            {
                name: "Relaxed Linen Tailoring",
                slug: "relaxed-linen-tailoring",
                description: "Breathable linen shirts and wide-leg trousers in coastal neutral palettes.",
                category: "clothing" as const,
                season: "summer",
                colors: ["beige", "ivory", "navy"],
                tags: ["linen", "minimalist", "summer"],
            },
            {
                name: "Monochrome Smart Casual",
                slug: "monochrome-smart-casual",
                description: "Clean tonal layering pairing structured outerwear with crisp footwear.",
                category: "styling" as const,
                season: "all-season",
                colors: ["black", "charcoal", "white"],
                tags: ["monochrome", "smart-casual"],
            },
        ];

        for (const trend of defaults) {
            await FashionTrend.updateOne(
                { slug: trend.slug },
                { $setOnInsert: trend },
                { upsert: true },
            );
        }
        console.log("Seeded default fashion trends.");
    } finally {
        await mongoose.disconnect();
    }
}

seedTrends().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
