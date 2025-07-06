import { vi } from 'vitest';

// Global mocks for Nuxt/Nitro runtime
global.defineEventHandler = vi.fn((handler) => handler);
global.createError = vi.fn((error) => error);
global.useRuntimeConfig = vi.fn(() => ({
  searchApiUrl: 'https://mock-api.com',
  searchApiKey: 'mock-api-key',
  cognito: {
    region: 'us-east-1',
    userPoolId: 'mock-pool-id',
    clientId: 'mock-client-id',
    clientSecret: 'mock-client-secret'
  },
  db: {
    host: 'localhost',
    port: 5432,
    name: 'test_db',
    user: 'test_user',
    pass: 'test_pass',
    encryptionKey: 'test-key'
  }
}));

// Mock global $fetch
global.$fetch = vi.fn();

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: vi.fn(),
  error: vi.fn(),
  warn: vi.fn(),
  info: vi.fn()
};

// Mock FormData globally
global.FormData = class FormData {
  private data: Map<string, any> = new Map();

  append(key: string, value: any, filename?: string) {
    this.data.set(key, { value, filename });
  }

  get(key: string) {
    return this.data.get(key)?.value;
  }

  has(key: string) {
    return this.data.has(key);
  }

  delete(key: string) {
    this.data.delete(key);
  }

  entries() {
    return this.data.entries();
  }

  keys() {
    return this.data.keys();
  }

  values() {
    return Array.from(this.data.values()).map(item => item.value);
  }

  forEach(callback: (value: any, key: string, parent: FormData) => void) {
    for (const [key, item] of this.data.entries()) {
      callback(item.value, key, this);
    }
  }
};

// Mock Blob globally
global.Blob = class Blob {
  size: number;
  type: string;
  
  constructor(parts: any[], options: { type?: string } = {}) {
    this.type = options.type || '';
    this.size = parts.reduce((acc, part) => {
      if (typeof part === 'string') return acc + part.length;
      if (part instanceof ArrayBuffer) return acc + part.byteLength;
      if (part && part.length) return acc + part.length;
      return acc;
    }, 0);
  }
};

// Mock clean URL utility
vi.mock('../utils', () => ({
  cleanUrl: vi.fn((url: string) => url.replace(/\/\/+/g, '/')),
  genGuid: vi.fn(() => 'mock-guid'),
  formatDate: vi.fn(),
  formatTime: vi.fn(),
  formatDateTime: vi.fn()
}));

// Mock handleApiError utility
vi.mock('../utils/handleApiError', () => ({
  handleApiError: vi.fn((error, context) => {
    throw {
      statusCode: error.status || 500,
      statusMessage: `${context} error`
    };
  })
}));

// Set up test environment
beforeEach(() => {
  vi.clearAllMocks();
});
