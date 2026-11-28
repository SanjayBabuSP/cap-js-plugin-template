import type { CdsRuntime, CdsService } from '../../src/types';

interface MockCdsOptions {
  requires?: Record<string, unknown>;
  root?: Record<string, unknown>;
}

export interface MockLogger {
  debug: jest.Mock;
  info: jest.Mock;
  warn: jest.Mock;
  error: jest.Mock;
}

export interface MockCds {
  cds: CdsRuntime;
  logger: MockLogger;
}

export function createLogger(): MockLogger {
  return {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };
}

export function createMockCds(options: MockCdsOptions = {}): MockCds {
  const logger = createLogger();
  const env = {
    requires: options.requires ?? {},
    ...(options.root ?? {}),
  };

  const cds = {
    env,
    log: jest.fn(() => logger),
  } as unknown as CdsRuntime;

  return { cds, logger };
}

export interface MockService {
  service: CdsService;
  before: jest.Mock;
}

export function createMockService(name = 'TestService'): MockService {
  const before = jest.fn();
  const service = {
    name,
    before,
  } as unknown as CdsService;

  return { service, before };
}
