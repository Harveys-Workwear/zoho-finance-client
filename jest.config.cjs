/** @type {import('jest').Config} */
module.exports = {
  rootDir: "./tests",
  testEnvironment: "node",
  clearMocks: true,
  transform: {
    "^.+\\.ts$": "@swc/jest",
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/../src/$1",
  },
  moduleFileExtensions: ["ts", "js"],
  testMatch: ["**/*.test.ts"],
};
