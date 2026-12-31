import "@testing-library/jest-dom";

// keep test output clean: pino stays silent unless LOG_LEVEL is set explicitly
process.env.LOG_LEVEL = process.env.LOG_LEVEL ?? "silent";
