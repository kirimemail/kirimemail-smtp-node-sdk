import { SmtpClient } from '../client/SmtpClient';
import { Domain } from '../models/Domain';
import { Pagination } from '../models/Pagination';
import { ApiResponse, RequestOptions, CreateDomainOptions, DomainTrackingSettings, AuthDomainSetupOptions, TrackingDomainSetupOptions } from '../types';
import { ApiException } from '../exceptions';

/**
 * API class for managing domains
 */
export class DomainsApi {
  private client: SmtpClient;

  constructor(client: SmtpClient) {
    this.client = client;
  }

  /**
   * List domains for the authenticated user
   *
   * @param params Query parameters (limit, page, search)
   * @returns Promise resolving to domains list with pagination
   * @throws ApiException
   */
  public async listDomains(
    params: {
      limit?: number;
      page?: number;
      search?: string;
    } = {}
  ): Promise<{
    data: Domain[];
    pagination: Pagination;
  }> {
    try {
      const response = await this.client.get('api/domains', params);

      const domains = response.data?.data || [];
      const domainModels = domains.map((domainData: any) => Domain.fromAPI(domainData));

      const pagination = response.pagination ?
        new Pagination(response.pagination) : new Pagination({});

      return {
        data: domainModels,
        pagination,
      };
    } catch (error) {
      throw this.handleError(error, 'Failed to list domains');
    }
  }

  /**
   * Create a new domain
   *
   * @param options Domain creation options
   * @returns Promise resolving to domain creation response
   * @throws ApiException
   */
  public async createDomain(options: CreateDomainOptions): Promise<{
    success: boolean;
    message?: string;
    data: {
      domain: string;
      verification_code?: string;
    };
  }> {
    try {
      const response = await this.client.post('api/domains', options);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to create domain');
    }
  }

  /**
   * Get domain details
   *
   * @param domain Domain name
   * @returns Promise resolving to domain details
   * @throws ApiException
   */
  public async getDomain(domain: string): Promise<{
    success: boolean;
    data: Domain;
  }> {
    try {
      const response = await this.client.get(`api/domains/${domain}`);

      return {
        success: true,
        data: Domain.fromAPI(response.data),
      };
    } catch (error) {
      throw this.handleError(error, 'Failed to get domain details');
    }
  }

  /**
   * Update domain configuration
   *
   * @param domain Domain name
   * @param settings Tracking settings to update
   * @returns Promise resolving to updated domain settings
   * @throws ApiException
   */
  public async updateDomain(
    domain: string,
    settings: DomainTrackingSettings
  ): Promise<{
    success: boolean;
    data: DomainTrackingSettings;
  }> {
    try {
      const response = await this.client.put(`api/domains/${domain}`, settings);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to update domain');
    }
  }

  /**
   * Delete a domain
   *
   * @param domain Domain name
   * @returns Promise resolving when domain is deleted
   * @throws ApiException
   */
  public async deleteDomain(domain: string): Promise<void> {
    try {
      await this.client.delete(`api/domains/${domain}`);
      return;
    } catch (error) {
      throw this.handleError(error, 'Failed to delete domain');
    }
  }

  /**
   * Setup authentication domain for a domain
   *
   * @param domain Domain name
   * @param options Authentication domain setup options
   * @returns Promise resolving to auth domain setup response
   * @throws ApiException
   */
  public async setupAuthDomain(
    domain: string,
    options: AuthDomainSetupOptions
  ): Promise<{
    success: boolean;
    data: {
      auth_domain: string;
    };
  }> {
    try {
      const response = await this.client.post(`api/domains/${domain}/setup-auth-domain`, options);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to setup authentication domain');
    }
  }

  /**
   * Verify mandatory DNS records for a domain
   *
   * @param domain Domain name
   * @returns Promise resolving to DNS verification results
   * @throws ApiException
   */
  public async verifyMandatoryRecords(domain: string): Promise<{
    success: boolean;
    data: {
      records: {
        dkim: boolean;
        spf: boolean;
        ownership?: boolean;
        mx: boolean;
      };
    };
  }> {
    try {
      const response = await this.client.post(`api/domains/${domain}/verify-mandatory`);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to verify mandatory records');
    }
  }

  /**
   * Verify authentication domain DNS records
   *
   * @param domain Domain name
   * @returns Promise resolving to auth domain DNS verification results
   * @throws ApiException
   */
  public async verifyAuthDomainRecords(domain: string): Promise<{
    success: boolean;
    data: {
      records: {
        auth_dkim: boolean;
        auth_spf: boolean;
        auth_mx: boolean;
      };
    };
  }> {
    try {
      const response = await this.client.post(`api/domains/${domain}/verify-auth-domain`);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to verify authentication domain records');
    }
  }

  /**
   * Setup tracking domain for a domain
   *
   * @param domain Domain name
   * @param options Tracking domain setup options
   * @returns Promise resolving to tracking domain setup response
   * @throws ApiException
   */
  public async setupTrackingDomain(
    domain: string,
    options: TrackingDomainSetupOptions
  ): Promise<{
    success: boolean;
    data: {
      tracking_domain: string;
    };
  }> {
    try {
      const response = await this.client.post(`api/domains/${domain}/setup-tracklink`, options);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to setup tracking domain');
    }
  }

  /**
   * Verify tracking domain DNS records
   *
   * @param domain Domain name
   * @returns Promise resolving to tracking domain DNS verification results
   * @throws ApiException
   */
  public async verifyTrackingDomainRecords(domain: string): Promise<{
    success: boolean;
    data: {
      records: {
        cname: boolean;
        tracking_domain: string;
      };
    };
  }> {
    try {
      const response = await this.client.post(`api/domains/${domain}/verify-tracklink`);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to verify tracking domain records');
    }
  }

  /**
   * Get ed25519 DKIM status for a domain
   *
   * @param domain Domain name
   * @returns Promise resolving to ed25519 DKIM status
   * @throws ApiException
   */
  public async getEd25519Status(domain: string): Promise<{
    success: boolean;
    data: {
      configured: boolean;
      selector: string | null;
      record: string | null;
    };
  }> {
    try {
      const response = await this.client.get(`api/domains/${domain}/ed25519`);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to get ed25519 DKIM status');
    }
  }

  /**
   * Generate (or return the existing) ed25519 DKIM keypair for a domain
   *
   * Publish the returned TXT record, then run verification.
   *
   * @param domain Domain name
   * @returns Promise resolving to the ed25519 DKIM selector and TXT record
   * @throws ApiException
   */
  public async generateEd25519Keys(domain: string): Promise<{
    success: boolean;
    message?: string;
    data: {
      selector: string;
      record: string;
    };
  }> {
    try {
      const response = await this.client.post(`api/domains/${domain}/ed25519`);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to generate ed25519 DKIM keys');
    }
  }

  /**
   * Rotate the primary RSA DKIM keypair for a domain
   *
   * Signing switches to the new key immediately; verify DNS again afterwards.
   *
   * @param domain Domain name
   * @param options Optional key length
   * @returns Promise resolving to the new selector and DKIM TXT record
   * @throws ApiException
   */
  public async regenerateDkimKey(
    domain: string,
    options: { dkim_key_length?: 1024 | 2048 } = {}
  ): Promise<{
    success: boolean;
    message?: string;
    data: {
      domain: string;
      selector: string;
      dns_record: string;
      key_length: number;
    };
  }> {
    try {
      const response = await this.client.post(`api/domains/${domain}/rsa/generate`, options);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to regenerate DKIM key');
    }
  }

  /**
   * Rotate the domain ownership verification code
   *
   * Publish the new code at `_kirimemail.<domain>` and verify again.
   *
   * @param domain Domain name
   * @returns Promise resolving to the new verification code
   * @throws ApiException
   */
  public async regenerateVerificationCode(domain: string): Promise<{
    success: boolean;
    message?: string;
    data: {
      domain: string;
      verification_code: string;
    };
  }> {
    try {
      const response = await this.client.post(`api/domains/${domain}/verification-code/generate`);
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to regenerate verification code');
    }
  }

  /**
   * Delete authentication domain for a domain
   *
   * @param domain Domain name
   * @returns Promise resolving when auth domain is deleted
   * @throws ApiException
   */
  public async deleteAuthDomain(domain: string): Promise<void> {
    try {
      await this.client.delete(`api/domains/${domain}/auth-domain`);
      return;
    } catch (error) {
      throw this.handleError(error, 'Failed to delete authentication domain');
    }
  }

  /**
   * Delete tracking domain for a domain
   *
   * @param domain Domain name
   * @returns Promise resolving when tracking domain is deleted
   * @throws ApiException
   */
  public async deleteTrackingDomain(domain: string): Promise<void> {
    try {
      await this.client.delete(`api/domains/${domain}/tracklink`);
      return;
    } catch (error) {
      throw this.handleError(error, 'Failed to delete tracking domain');
    }
  }

  /**
   * Handle errors and add context
   */
  private handleError(error: any, _defaultMessage: string): never {
    if (error instanceof ApiException) {
      throw error;
    }

    // Re-throw with additional context
    throw new ApiException(`${error.message}`);
  }
}