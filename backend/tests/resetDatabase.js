const prisma = require("../src/config/db");

async function resetDatabase() {
    if (
        process.env.NODE_ENV !== "test" ||
        process.env.DATABASE_URL !== "file:./test.db"
    ) {
        throw new Error("Database reset is allowed only in tests");
    }

    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
}

module.exports = resetDatabase;