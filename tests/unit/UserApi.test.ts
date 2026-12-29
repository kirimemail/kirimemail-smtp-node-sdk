jest.mock('../../src/client/SmtpClient', () => ({
  SmtpClient: jest.fn(),
}), { virtual: true });

import { UserApi } from '../../src/api/UserApi';
import { UserApiToken } from '../../src/models/UserApiToken';
import {
  createMockKy,
  mockKyResponse,
  resetMockKy,
  getMockRequests,
} from '../utils/mockKy';

describe('UserApi API tokens', () => {
  let userApi: UserApi;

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

    userApi = new UserApi(mockClient);
  });

  describe('listApiTokens', () => {
    it('should map tokens and preserve null scopes and domains', async () => {
      mockKyResponse('GET', 'api/user/api-tokens', {
        status: 200,
        json: {
          success: true,
          data: [
            {
              id: 1,
              name: 'CI deploy key',
              token_prefix: 'ut_a1b2c3',
              scopes: null,
              domains: ['example.com'],
              full_domain_access: false,
              full_access: false,
              is_active: true,
              expires_at: null,
              last_used_at: '2026-12-01T10:00:00+00:00',
              available_scopes: ['logs:read', 'messages:write'],
            },
          ],
        },
      });

      const result = await userApi.listApiTokens();

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data[0]).toBeInstanceOf(UserApiToken);
      expect(result.data[0].id).toBe(1);
      expect(result.data[0].token_prefix).toBe('ut_a1b2c3');
      expect(result.data[0].scopes).toBeNull();
      expect(result.data[0].domains).toEqual(['example.com']);
      expect(result.data[0].full_domain_access).toBe(false);
      expect(result.data[0].expires_at).toBeNull();
      expect(result.data[0].last_used_at).toBe('2026-12-01T10:00:00+00:00');

      const requests = getMockRequests();
      expect(requests[0].url).toBe('api/user/api-tokens');
      expect(requests[0].options.method).toBe('GET');
    });

    it('should return an empty array when the user has no tokens', async () => {
      mockKyResponse('GET', 'api/user/api-tokens', {
        status: 200,
        json: { success: true, data: [] },
      });

      const result = await userApi.listApiTokens();

      expect(result.data).toHaveLength(0);
    });
  });

  describe('createApiToken', () => {
    it('should create a token and return the raw secret once', async () => {
      mockKyResponse('POST', 'api/user/api-tokens', {
        status: 201,
        json: {
          success: true,
          message: 'API token created successfully',
          token: 'ut_abc123',
          data: {
            id: 7,
            name: 'CI deploy key',
            token_prefix: 'ut_a1b2c3',
            scopes: ['logs:read'],
            domains: ['example.com'],
            full_domain_access: false,
            full_access: false,
            is_active: true,
            expires_at: '2027-01-01T00:00:00+00:00',
            last_used_at: null,
            available_scopes: ['logs:read', 'messages:write'],
          },
        },
      });

      const result = await userApi.createApiToken({
        name: 'CI deploy key',
        scopes: ['logs:read'],
        domains: ['example.com'],
        expires_at: '2027-01-01T00:00:00Z',
      });

      expect(result.token).toBe('ut_abc123');
      expect(result.data).toBeInstanceOf(UserApiToken);
      expect(result.data.id).toBe(7);
      expect(result.data.scopes).toEqual(['logs:read']);

      const requests = getMockRequests();
      expect(requests[0].url).toBe('api/user/api-tokens');
      expect(requests[0].options.method).toBe('POST');
      expect(JSON.parse(requests[0].options.body as string)).toEqual({
        name: 'CI deploy key',
        scopes: ['logs:read'],
        domains: ['example.com'],
        expires_at: '2027-01-01T00:00:00Z',
      });
    });
  });

  describe('updateApiTokenScopes', () => {
    it('should send scopes and domains and return the updated token', async () => {
      mockKyResponse('PUT', 'api/user/api-tokens/7/scopes', {
        status: 200,
        json: {
          success: true,
          message: 'API token scopes updated successfully',
          data: {
            id: 7,
            name: 'CI deploy key',
            token_prefix: 'ut_a1b2c3',
            scopes: ['logs:read', 'messages:write'],
            domains: null,
            full_domain_access: true,
            full_access: false,
            is_active: true,
            expires_at: null,
            last_used_at: null,
            available_scopes: ['logs:read', 'messages:write'],
          },
        },
      });

      const result = await userApi.updateApiTokenScopes(7, {
        scopes: ['logs:read', 'messages:write'],
        domains: null,
      });

      expect(result.data.scopes).toEqual(['logs:read', 'messages:write']);
      expect(result.data.domains).toBeNull();
      expect(result.data.full_domain_access).toBe(true);

      const requests = getMockRequests();
      expect(requests[0].options.method).toBe('PUT');
      expect(JSON.parse(requests[0].options.body as string)).toEqual({
        scopes: ['logs:read', 'messages:write'],
        domains: null,
      });
    });
  });

  describe('regenerateApiToken', () => {
    it('should return a new secret and keep the token settings', async () => {
      mockKyResponse('POST', 'api/user/api-tokens/7/regenerate', {
        status: 200,
        json: {
          success: true,
          message: 'API token regenerated successfully',
          token: 'ut_newsecret',
          data: {
            id: 7,
            name: 'CI deploy key',
            token_prefix: 'ut_a1b2c3',
            scopes: ['logs:read'],
            domains: ['example.com'],
            full_domain_access: false,
            full_access: false,
            is_active: true,
            expires_at: '2027-01-01T00:00:00+00:00',
            last_used_at: null,
            available_scopes: ['logs:read'],
          },
        },
      });

      const result = await userApi.regenerateApiToken(7);

      expect(result.token).toBe('ut_newsecret');
      expect(result.data.name).toBe('CI deploy key');
      expect(result.data.scopes).toEqual(['logs:read']);

      const requests = getMockRequests();
      expect(requests[0].url).toBe('api/user/api-tokens/7/regenerate');
      expect(requests[0].options.method).toBe('POST');
    });
  });

  describe('revokeApiToken', () => {
    it('should revoke the token', async () => {
      mockKyResponse('DELETE', 'api/user/api-tokens/7', {
        status: 200,
        json: { success: true, message: 'API token revoked successfully' },
      });

      const result = await userApi.revokeApiToken(7);

      expect(result.success).toBe(true);
      expect(result.message).toBe('API token revoked successfully');

      const requests = getMockRequests();
      expect(requests[0].url).toBe('api/user/api-tokens/7');
      expect(requests[0].options.method).toBe('DELETE');
    });
  });

  describe('getQuota', () => {
    it('should expose allowance billing fields when present', async () => {
      mockKyResponse('GET', 'api/quota', {
        status: 200,
        json: {
          success: true,
          data: {
            current_quota: 850,
            max_quota: 1000,
            usage_percentage: 15,
            billing_mode: 'allowance',
            configured: true,
            hourly: { limit: 100, used: 10, remaining: null, reset_at: '2026-01-01T00:00:00Z' },
            daily: { limit: 1000, used: 100, remaining: 900, reset_at: '2026-01-02T00:00:00Z' },
          },
        },
      });

      const result = await userApi.getQuota();

      expect(result.data.billing_mode).toBe('allowance');
      expect(result.data.configured).toBe(true);
      expect(result.data.hourly?.remaining).toBeNull();
      expect(result.data.daily?.remaining).toBe(900);
    });
  });
});
