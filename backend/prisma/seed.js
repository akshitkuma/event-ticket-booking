require("dotenv").config();

const bcrypt = require("bcryptjs");
const prisma = require("../src/config/db");

async function main() {
    const email = "admin@eventify.local";
    const password = process.env.ADMIN_PASSWORD;

    const existingAdmin = await prisma.user.findUnique({
        where: { email }
    });

    if (existingAdmin) {
        if (existingAdmin.role !== "ADMIN") {
            throw new Error("Admin email is already in use");
        }

        console.log("Admin account already exists");
        return;
    }

    if (
        !password ||
        password.length < 8 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        throw new Error("Provide a valid admin password");
    }

    await prisma.user.create({
        data: {
            name: "Eventify Admin",
            email,
            password: await bcrypt.hash(password, 10),
            role: "ADMIN"
        }
    });

    console.log("Admin account created successfully");
    console.log("Admin email:", email);
}

main()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });