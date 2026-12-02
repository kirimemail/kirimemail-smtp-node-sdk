import { SmtpClient } from '../client/SmtpClient';
import { Quota } from '../models/Quota';
import { UserApiToken } from '../models/UserApiToken';
import {
  ApiResponse,
  CreateUserTokenOptions,
  UpdateUserTokenScopesOptions,
  UserTokenCreateResult,
  UserTokenRegenerateResult,
} from '../types';
import { ApiException } from '../exceptions';

export class UserApi {
  private client: SmtpClient;

  constructor(client: SmtpClient) {
    this.client = client;
  }

  public async getQuota(): Promise<{
    success: boolean;
    data: Quota;
  }> {
    try {
      const response = await this.client.get('api/quota');

      if (response.data) {
        response.data = Quota.fromAPI(response.data);
      }

      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to get user quota');
    }
  }

  /**
   * List the additional API tokens of the authenticated user
   *
   * Secrets are never included — only the identifying prefix.
   */
  public async listApiTokens(): Promise<{
    success: boolean;
    data: UserApiToken[];
  }> {
    try {
      const response = await this.client.get('api/user/api-tokens');

      return {
        success: response.success,
        data: (response.data || []).map((token: any) =>
          UserApiToken.fromAPI(token)
        ),
      };
    } catch (error) {
      throw this.handleError(error, 'Failed to list API tokens');
    }
  }

  /**
   * Create a new API token for the authenticated user
   *
   * The raw secret is returned once, in `token`. Omit `scopes` for an
   * unrestricted token and omit `domains` to allow all of the user's domains.
   */
  public async createApiToken(
    options: CreateUserTokenOptions
  ): Promise<UserTokenCreateResult<UserApiToken>> {
    try {
      // SAFETY: this endpoint returns the raw secret as a sibling of `data`
      // instead of inside it, which ApiResponse<T> cannot express. The shape is
      // pinned by docs.json (201 response); `data` is still normalised below.
      const response = (await this.client.post(
        'api/user/api-tokens',
        options
      )) as unknown as UserTokenCreateResult<any>;

      return {
        success: response.success,
        message: response.message,
        token: response.token,
        data: UserApiToken.fromAPI(response.data),
      };
    } catch (error) {
      throw this.handleError(error, 'Failed to create API token');
    }
  }

  /**
   * Replace the permission scopes and/or domain allowlist of an API token
   *
   * `scopes: null` restores unrestricted access; omitting `domains` leaves the
   * allowlist unchanged.
   */
  public async updateApiTokenScopes(
    id: number,
    options: UpdateUserTokenScopesOptions = {}
  ): Promise<{
    success: boolean;
    message?: string;
    data: UserApiToken;
  }> {
    try {
      const response = await this.client.put(
        `api/user/api-tokens/${id}/scopes`,
        options
      );

      return {
        success: response.success,
        message: response.message,
        data: UserApiToken.fromAPI(response.data),
      };
    } catch (error) {
      throw this.handleError(error, 'Failed to update API token scopes');
    }
  }

  /**
   * Issue a new secret for an API token, keeping its name, scopes, domains and
   * expiry
   *
   * The raw secret is returned once, in `token`.
   */
  public async regenerateApiToken(
    id: number
  ): Promise<UserTokenRegenerateResult<UserApiToken>> {
    try {
      // SAFETY: the rotated secret is returned as a sibling of `data` rather
      // than inside it, which ApiResponse<T> cannot express. Shape is pinned by
      // docs.json (200 response); `data` is normalised below.
      const response = (await this.client.post(
        `api/user/api-tokens/${id}/regenerate`
      )) as unknown as UserTokenRegenerateResult<any>;

      return {
        success: response.success,
        message: response.message,
        token: response.token,
        data: UserApiToken.fromAPI(response.data),
      };
    } catch (error) {
      throw this.handleError(error, 'Failed to regenerate API token');
    }
  }

  /**
   * Revoke an API token
   *
   * The record is kept for auditing but the secret stops working immediately.
   */
  public async revokeApiToken(id: number): Promise<{
    success: boolean;
    message?: string;
  }> {
    try {
      return await this.client.delete(`api/user/api-tokens/${id}`);
    } catch (error) {
      throw this.handleError(error, 'Failed to revoke API token');
    }
  }

  private handleError(error: any, _defaultMessage: string): never {
    if (error instanceof ApiException) {
      throw error;
    }

    throw new ApiException(`${error.message}`);
  }
}

export type UserApiResponse = ApiResponse<UserApiToken>;
