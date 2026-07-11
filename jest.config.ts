import type { Config } from 'jest';
import path from 'node:path';

const workspaceRoot = path.join(__dirname);

const shared = {
  preset: 'ts-jest',
  testEnvironment: 'node' as const,
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.spec.ts', '!src/**/index.ts'],
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '\\.module\\.ts$',
    'airwallex-client\\.factory\\.ts$',
    'airwallex-payment\\.provider\\.ts$',
  ],
  moduleNameMapper: {
    '^@sharky095/paypro-common$': path.join(workspaceRoot, 'packages/common/src'),
    '^@sharky095/paypro-airwallex$': path.join(workspaceRoot, 'packages/airwallex/src'),
    '^@sharky095/paypro-core$': path.join(workspaceRoot, 'packages/core/src'),
    '^@sharky095/paypro-testing$': path.join(workspaceRoot, 'packages/testing/src'),
  },
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 85,
      lines: 90,
      statements: 90,
    },
  },
};

const config: Config = {
  rootDir: workspaceRoot,
  projects: [
    {
      ...shared,
      displayName: 'common',
      rootDir: path.join(workspaceRoot, 'packages/common'),
      testMatch: ['<rootDir>/src/**/*.spec.ts'],
    },
    {
      ...shared,
      displayName: 'airwallex',
      rootDir: path.join(workspaceRoot, 'packages/airwallex'),
      testMatch: ['<rootDir>/src/**/*.spec.ts'],
    },
    {
      ...shared,
      displayName: 'core',
      rootDir: path.join(workspaceRoot, 'packages/core'),
      testMatch: ['<rootDir>/src/**/*.spec.ts'],
    },
    {
      ...shared,
      displayName: 'testing',
      rootDir: path.join(workspaceRoot, 'packages/testing'),
      testMatch: ['<rootDir>/src/**/*.spec.ts'],
    },
  ],
};

export default config;
