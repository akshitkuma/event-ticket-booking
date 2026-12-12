process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test.db";
process.env.JWT_SECRET = "eventify-test-secret-only";
process.env.JWT_EXPIRES_IN = "1d";