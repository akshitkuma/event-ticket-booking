module.exports = {
    testEnvironment: "node",
    globalSetup: "./tests/globalSetup.js",
    setupFiles: ["./tests/setup.js"],
    collectCoverageFrom: [
        "src/**/*.js",
        "!src/server.js"
    ]
};