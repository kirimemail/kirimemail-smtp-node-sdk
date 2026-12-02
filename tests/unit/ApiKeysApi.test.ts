jest.mock('../../src/client/SmtpClient', () => ({
  SmtpClient: jest.fn(),
}), { virtual: true });

import { ApiKeysApi } from '../../src/api/ApiKeysApi';
import { DomainApiKey } from '../../src/models/DomainApiKey';
import {
  createMockKy,
  mockKyResponse,
  resetMockKy,
  getMockRequests,
} from '../utils/mockKy';

describe('ApiKeysApi', () => {
  let apiKeysApi: ApiKeysApi;

  beforeEach(() => {
    jest.clearAllMocks();
    resetMockKy();

    const mockKyImpl = createMockKy();

    const mockClient: any = {
      ...mockKyImpl,
      get: jest.fn().mockImplementation((url: string, params?: any, options?: any) =>
        mockClient.makeRequest('GET', url, { searchParams: params, headers: options?.headers })),
      post: jest.fn().mockImplementation((url: string, data?: any, options?: any) =>
        mockClient.makeRequest('POST', url, { json: data, headers: options?.headers })),
      put: jest.fn().mockImplementation((url: string, data?: any, options?: any) =>
        mockClient.makeRequest('PUT', url, { json: data, headers: options?.headers })),
      delete: jest.fn().mockImplementation((url: string, params?: any, options?: any) =>
        mockClient.makeRequest('DELETE', url, { searchParams: params, headers: options?.headers })),
      makeRequest: jest.fn().mockImplementation(async (method: string, endpoint: string, options: any) => {
        const response = await mockKyImpl(endpoint, { ...options, method });

        if (response.ok) {
          if (response.status === 204) {
            return { success: true };
          }
          return await response.json();
        }

        throw new Error(`Unexpected status code: ${response.status}`);
      }),
    };

    apiKeysApi = new ApiKeysApi(mockClient);
  });

  describe('getApiKey', () => {
    it('should return the API key status with a null prefix when no key exists', async () => {
      mockKyResponse('GET', 'api/domains/example.com/api-key', {
        status: 200,
        json: {
          success: true,
          data: {
            has_key: false,
            api_key_prefix: null,
            api_scopes: null,
            full_access: true,
            available_scopes: ['messages:write', 'logs:read'],
          },
        },
      });

      const result = await apiKeysApi.getApiKey('example.com');

      expect(result.success).toBe(true);
      expect(result.data).toBeInstanceOf(DomainApiKey);
      expect(result.data.has_key).toBe(false);
      expect(result.data.api_key_prefix).toBeNull();
      expect(result.data.api_scopes).toBeNull();
      expect(result.data.full_access).toBe(true);
      expect(result.data.available_scopes).toEqual(['messages:write', 'logs:read']);

      const requests = getMockRequests();
      expect(requests).toHaveLength(1);
      expect(requests[0].url).toBe('api/domains/example.com/api-key');
      expect(requests[0].options.method).toBe('GET');
    });

    it('should expose the assigned scopes', async () => {
      mockKyResponse('GET', 'api/domains/example.com/api-key', {
        status: 200,
        json: {
          success: true,
          data: {
            has_key: true,
            api_key_prefix: 'key_a1b2',
            api_scopes: ['logs:read'],
            full_access: false,
            available_scopes: ['messages:write', 'logs:read'],
          },
        },
      });

      const result = await apiKeysApi.getApiKey('example.com');

      expect(result.data.has_key).toBe(true);
      expect(result.data.api_key_prefix).toBe('key_a1b2');
      expect(result.data.api_scopes).toEqual(['logs:read']);
      expect(result.data.full_access).toBe(false);
    });
  });

  describe('createApiKey', () => {
    it('should generate a key and return the secret once', async () => {
      mockKyResponse('POST', 'api/domains/example.com/api-key', {
        status: 201,
        json: {
          success: true,
          message: 'API key generated successfully',
          api_key: 'key_abc',
          api_secret: 's3cret',
          api_scopes: ['messages:write'],
        },
      });

      const result = await apiKeysApi.createApiKey('example.com', {
        scopes: ['messages:write'],
      });

      expect(result.api_key).toBe('key_abc');
      expect(result.api_secret).toBe('s3cret');
      expect(result.api_scopes).toEqual(['messages:write']);

      const requests = getMockRequests();
      expect(requests[0].url).toBe('api/domains/example.com/api-key');
      expect(requests[0].options.method).toBe('POST');
      expect(JSON.parse(requests[0].options.body as string)).toEqual({
        scopes: ['messages:write'],
      });
    });

    it('should normalise a null api_scopes to null for the legacy unrestricted key', async () => {
      mockKyResponse('POST', 'api/domains/example.com/api-key', {
        status: 201,
        json: {
          success: true,
          message: 'API key generated successfully',
          api_key: 'key_abc',
          api_secret: 's3cret',
        },
      });

      const result = await apiKeysApi.createApiKey('example.com');

      expect(result.api_scopes).toBeNull();
    });
  });

  describe('updateApiKeyScopes', () => {
    it('should replace scopes and return the new list', async () => {
      mockKyResponse('PUT', 'api/domains/example.com/api-key/scopes', {
        status: 200,
        json: {
          success: true,
          message: 'API key scopes updated successfully',
          api_scopes: ['logs:read', 'messages:write'],
        },
      });

      const result = await apiKeysApi.updateApiKeyScopes('example.com', {
        scopes: ['logs:read', 'messages:write'],
      });

      expect(result.api_scopes).toEqual(['logs:read', 'messages:write']);

      const requests = getMockRequests();
      expect(requests[0].options.method).toBe('PUT');
      expect(JSON.parse(requests[0].options.body as string)).toEqual({
        scopes: ['logs:read', 'messages:write'],
      });
    });

    it('should send an empty array to deny every scoped endpoint', async () => {
      mockKyResponse('PUT', 'api/domains/example.com/api-key/scopes', {
        status: 200,
        json: {
          success: true,
          message: 'API key scopes updated successfully',
          api_scopes: [],
        },
      });

      const result = await apiKeysApi.updateApiKeyScopes('example.com', { scopes: [] });

      expect(result.api_scopes).toEqual([]);
      expect(JSON.parse(getMockRequests()[0].options.body as string)).toEqual({ scopes: [] });
    });
  });

  describe('revokeApiKey', () => {
    it('should revoke the key', async () => {
      mockKyResponse('DELETE', 'api/domains/example.com/api-key', {
        status: 200,
        json: { success: true, message: 'API key revoked successfully' },
      });

      const result = await apiKeysApi.revokeApiKey('example.com');

      expect(result.success).toBe(true);
      expect(result.message).toBe('API key revoked successfully');

      const requests = getMockRequests();
      expect(requests[0].url).toBe('api/domains/example.com/api-key');
      expect(requests[0].options.method).toBe('DELETE');
    });
  });
});
