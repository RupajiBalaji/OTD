import "../src/config/env";
import mongoose from "mongoose";
import { User } from "../src/models/User";
import { hashPassword } from "../src/utils/password";

async function createAdmin(): Promise<void> {
    const email = process.env.ADMIN_EMAIL || "admin@aifashion.local";
    const password = process.env.ADMIN_PASSWORD || "AdminPass123!";
    const name = process.env.ADMIN_NAME || "Platform Admin";

    await mongoose.connect(process.env.MONGODB_URI!);
    try {
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            console.log(`Admin user already exists: ${email}`);
            return;
        }
        const passwordHash = await hashPassword(password);
        await User.create({
            email: email.toLowerCase(),
            passwordHash,
            name,
            role: "admin",
        });
        console.log(`Created admin user: ${email}`);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin().catch((err) => {
    console.error("Failed to create admin:", err);
    process.exit(1);
});
