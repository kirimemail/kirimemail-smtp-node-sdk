import { SmtpClient } from '../client/SmtpClient';
import { DomainApiKey } from '../models/DomainApiKey';
import {
  ApiResponse,
  ApiKeyCreateResult,
  ApiKeyScopesResult,
  CreateApiKeyOptions,
  UpdateApiKeyScopesOptions,
} from '../types';
import { ApiException } from '../exceptions';

/**
 * Manage the API key configured for a domain.
 *
 * The secret is only ever returned by {@link createApiKey} — read it from the
 * response and store it securely, it cannot be retrieved afterwards.
 */
export class ApiKeysApi {
  private client: SmtpClient;

  constructor(client: SmtpClient) {
    this.client = client;
  }

  /**
   * Get the API key status of a domain (never returns the secret)
   */
  public async getApiKey(domain: string): Promise<{
    success: boolean;
    data: DomainApiKey;
  }> {
    try {
      const response = await this.client.get(`api/domains/${domain}/api-key`);

      return {
        success: response.success,
        data: DomainApiKey.fromAPI(response.data),
      };
    } catch (error) {
      throw this.handleError(error, 'Failed to get API key status');
    }
  }

  /**
   * Generate a new API key for a domain. The secret is returned once, here.
   *
   * Omit `scopes` (or pass `null`) for the legacy unrestricted key.
   */
  public async createApiKey(
    domain: string,
    options: CreateApiKeyOptions = {}
  ): Promise<ApiKeyCreateResult> {
    try {
      // SAFETY: this endpoint returns api_key/api_secret/api_scopes at the top
      // level of the envelope instead of inside `data`, which ApiResponse<T>
      // cannot express. The runtime shape is pinned by docs.json (201 response)
      // and `api_scopes` is normalised below, so a missing field cannot leak out.
      const response = (await this.client.post(
        `api/domains/${domain}/api-key`,
        options
      )) as unknown as ApiKeyCreateResult;

      return {
        success: response.success,
        message: response.message,
        api_key: response.api_key,
        api_secret: response.api_secret,
        api_scopes: response.api_scopes ?? null,
      };
    } catch (error) {
      throw this.handleError(error, 'Failed to generate API key');
    }
  }

  /**
   * Replace the permission scopes of a domain API key
   *
   * Passing `scopes: null` (or omitting it) restores unrestricted access, while
   * an empty array denies every scoped endpoint and keeps the key valid for
   * authentication.
   */
  public async updateApiKeyScopes(
    domain: string,
    options: UpdateApiKeyScopesOptions = {}
  ): Promise<ApiKeyScopesResult> {
    try {
      // SAFETY: like createApiKey, this endpoint returns `api_scopes` at the top
      // level of the envelope rather than inside `data`, which ApiResponse<T>
      // cannot express. Shape is pinned by docs.json (200 response).
      const response = (await this.client.put(
        `api/domains/${domain}/api-key/scopes`,
        options
      )) as unknown as ApiKeyScopesResult;

      return {
        success: response.success,
        message: response.message,
        api_scopes: response.api_scopes ?? null,
      };
    } catch (error) {
      throw this.handleError(error, 'Failed to update API key scopes');
    }
  }

  /**
   * Revoke the API key of a domain
   */
  public async revokeApiKey(domain: string): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      return await this.client.delete(`api/domains/${domain}/api-key`);
    } catch (error) {
      throw this.handleError(error, 'Failed to revoke API key');
    }
  }

  private handleError(error: any, _defaultMessage: string): never {
    if (error instanceof ApiException) {
      throw error;
    }

    throw new ApiException(`${error.message}`);
  }
}

export type ApiKeysApiResponse = ApiResponse<DomainApiKey>;
