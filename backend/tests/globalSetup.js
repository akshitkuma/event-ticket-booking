const { execFileSync } = require("child_process");

module.exports = async () => {
    execFileSync(
        process.execPath,
        [
            require.resolve("prisma/build/index.js"),
            "migrate",
            "deploy"
        ],
        {
            env: {
                ...process.env,
                DATABASE_URL: "file:./test.db"
            },
            stdio: "inherit"
        }
    );
};