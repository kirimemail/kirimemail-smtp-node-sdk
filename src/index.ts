// Core client and exceptions
export { SmtpClient } from './client/SmtpClient';
export {
  ApiException,
  AuthenticationException,
  ValidationException,
  NotFoundException,
  ServerException
} from './exceptions';

// Models
export {
  Credential,
  Domain,
  LogEntry,
  Pagination,
  Suppression,
  EmailValidationResult,
  Webhook,
  Quota,
  DomainApiKey,
  UserApiToken,
} from './models';

// SMTP Event Constants
export { SMTP_EVENTS } from './models/LogEntry';

// Type definitions
export type {
  BasicAuthCredentials,
  RequestOptions,
  ApiResponse,
  Pagination as PaginationType,
  PaginatedResponse,
  FileUpload,
  LogFilterOptions,
  DomainTrackingSettings,
  CreateDomainOptions,
  CreateCredentialOptions,
  EmailMessage,
  TemplateMessage,
  AuthDomainSetupOptions,
  TrackingDomainSetupOptions,
  EmailValidationOptions,
  BulkEmailValidationOptions,
  WebhookOptions,
  WebhookUpdateOptions,
  QuotaResult,
  CreateApiKeyOptions,
  UpdateApiKeyScopesOptions,
  ApiKeyCreateResult,
  ApiKeyScopesResult,
  CreateUserTokenOptions,
  UpdateUserTokenScopesOptions,
  UserTokenCreateResult,
  UserTokenRegenerateResult,
} from './types';

// API classes
export { CredentialsApi, DomainsApi, LogsApi, MessagesApi, SuppressionsApi, EmailValidationApi, WebhooksApi, UserApi, ApiKeysApi } from './api';

// Re-export for convenience
export type {
  CredentialData,
  DomainData,
  LogEntryData,
  PaginationData,
  SuppressionData,
  EmailValidationResultData,
  WebhookData,
  QuotaData,
  DomainApiKeyData,
  UserApiTokenData,
} from './models';