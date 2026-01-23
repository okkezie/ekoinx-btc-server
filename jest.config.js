module.exports = {
	preset: 'ts-jest',
	testEnvironment: 'node',
	testMatch: ['**/tests/**/*.test.ts'],
	moduleFileExtensions: ['ts', 'js', 'json'],
	collectCoverageFrom: [
		'src/**/*.ts',
		'!src/server.ts',
		'!**/node_modules/**'
	],
	coverageDirectory: 'coverage',
	verbose: true,
	testTimeout: 30000,
	setupFilesAfterEnv: ['./tests/setup.ts'],
	moduleNameMapper: {
		'^@/(.*)$': '<rootDir>/src/$1'
	}
};