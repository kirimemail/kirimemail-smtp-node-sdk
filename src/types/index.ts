/**
 * Basic authentication credentials
 */
export interface BasicAuthCredentials {
  username: string;
  token: string;
}

/**
 * HTTP request options
 */
export interface RequestOptions {
  headers?: Record<string, string>;
  timeout?: number;
  retries?: number;
}

/**
 * API response wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
  domain?: string;
  pagination?: Pagination;
  count?: number;
  offset?: number;
  limit?: number;
}

/**
 * Pagination metadata
 */
export interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

/**
 * File upload options
 */
export interface FileUpload {
  field: string;
  filename: string;
  content: Buffer | string;
  contentType?: string;
}

/**
 * Log filtering options
 */
export interface LogFilterOptions {
  start?: string | Date;
  end?: string | Date;
  sender?: string;
  recipient?: string;
  limit?: number;
  page?: number;
  offset?: number;
  event_type?: string;
  tags?: string;
}

/**
 * Domain tracking settings
 */
export interface DomainTrackingSettings {
  open_track?: boolean;
  click_track?: boolean;
  unsub_track?: boolean;
}

/**
 * Domain creation options
 */
export interface CreateDomainOptions {
  domain: string;
  dkim_key_length: 1024 | 2048;
}

/**
 * Credential creation options
 */
export interface CreateCredentialOptions {
  username: string;
}

/**
 * Email message data
 */
export interface EmailMessage {
  from: string;
  from_name?: string;
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  text?: string;
  html?: string;
  attachments?: FileUpload[];
  headers?: Record<string, string>;
}

/**
 * Template email message data
 */
export interface TemplateMessage {
  template_guid: string;
  to: string | string[];
  from?: string;
  from_name?: string;
  variables?: Record<string, any>;
}

/**
 * Per-recipient delivery identifier returned when an email is accepted
 * for sending. The same GUID is also sent as the X-Message-Guid header
 * on each email for delivery tracking and log correlation.
 */
export interface MessageRecipient {
  to: string;
  message_guid: string;
}

/**
 * Response for sending a transactional email
 */
export interface SendMessageResponse {
  success: boolean;
  message?: string;
  messages?: MessageRecipient[];
  data?: any;
}

/**
 * Response for sending a template-based email
 */
export interface SendTemplateMessageResponse {
  success: boolean;
  message?: string;
  template_guid?: string;
  template_name?: string;
  messages?: MessageRecipient[];
  data?: any;
}

/**
 * Authentication domain setup options
 */
export interface AuthDomainSetupOptions {
  auth_domain?: string;
  dkim_key_length: 1024 | 2048;
}

/**
 * Tracking domain setup options
 */
export interface TrackingDomainSetupOptions {
  tracking_domain: string;
}

export interface EmailValidationOptions {
  email: string;
}

export interface BulkEmailValidationOptions {
  emails: string[];
}

export interface WebhookOptions {
  type: 'queued' | 'send' | 'delivered' | 'bounced' | 'failed' | 'permanent_fail' | 'opened' | 'clicked' | 'unsubscribed' | 'temporary_fail' | 'deferred';
  url: string;
}

export interface WebhookUpdateOptions {
  type?: 'queued' | 'send' | 'delivered' | 'bounced' | 'failed' | 'permanent_fail' | 'opened' | 'clicked' | 'unsubscribed' | 'temporary_fail' | 'deferred';
  url?: string;
}

export interface QuotaResult {
  current_quota: number;
  max_quota: number;
  usage_percentage: number;
  billing_mode?: string;
  configured?: boolean;
  hourly?: {
    limit: number;
    used: number;
    remaining: number | null;
    reset_at: string;
  };
  daily?: {
    limit: number;
    used: number;
    remaining: number | null;
    reset_at: string;
  };
}

/**
 * Options for generating a domain API key
 *
 * Omit `scopes` (or pass `null`) for the legacy unrestricted key; pass an empty
 * array to create a key that authenticates but is denied every scoped endpoint.
 */
export interface CreateApiKeyOptions {
  scopes?: string[] | null;
}

/**
 * Options for replacing the scopes of a domain API key
 *
 * `scopes: null` restores unrestricted access.
 */
export interface UpdateApiKeyScopesOptions {
  scopes?: string[] | null;
}

/**
 * Response returned when a domain API key is generated.
 *
 * `api_secret` is only ever returned by this call.
 */
export interface ApiKeyCreateResult {
  success: boolean;
  message?: string;
  api_key: string;
  api_secret: string;
  api_scopes: string[] | null;
}

/**
 * Response returned after domain API key scopes are replaced
 */
export interface ApiKeyScopesResult {
  success: boolean;
  message?: string;
  api_scopes: string[] | null;
}

/**
 * Options for creating a user API token
 *
 * Omit `scopes` for an unrestricted token and omit `domains` to allow all of
 * the user's domains.
 */
export interface CreateUserTokenOptions {
  name: string;
  scopes?: string[] | null;
  domains?: string[] | null;
  expires_at?: string | null;
}

/**
 * Options for replacing the scopes and/or domain allowlist of a user API token
 *
 * Omitting `domains` leaves the allowlist unchanged; `domains: null` restores
 * all-domains access.
 */
export interface UpdateUserTokenScopesOptions {
  scopes?: string[] | null;
  domains?: string[] | null;
}

/**
 * Response returned when a user API token is created
 *
 * `token` holds the raw secret and is only ever returned by this call.
 */
export interface UserTokenCreateResult<TToken = any> {
  success: boolean;
  message?: string;
  token: string;
  data: TToken;
}

/**
 * Response returned when a user API token secret is regenerated
 */
export type UserTokenRegenerateResult<TToken = any> = UserTokenCreateResult<TToken>;