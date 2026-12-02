/**
 * API key status for a domain.
 *
 * The secret itself is only ever returned when the key is generated; this model
 * exposes the prefix so an existing key can be identified.
 */
export class DomainApiKey {
  /** Whether a domain API key is configured */
  public readonly has_key: boolean;
  /** First 8 characters of the API key, for identification only */
  public readonly api_key_prefix: string | null;
  /** Assigned permission scopes; null means unrestricted (legacy full access) */
  public readonly api_scopes: string[] | null;
  /** True when the key has unrestricted access (null scopes) */
  public readonly full_access: boolean;
  /** All scopes that can be assigned */
  public readonly available_scopes: string[];

  constructor(data: DomainApiKeyData) {
    this.has_key = data.has_key;
    this.api_key_prefix = data.api_key_prefix;
    this.api_scopes = data.api_scopes;
    this.full_access = data.full_access;
    this.available_scopes = data.available_scopes;
  }

  public static fromAPI(data: any): DomainApiKey {
    return new DomainApiKey({
      has_key: data.has_key ?? false,
      api_key_prefix: data.api_key_prefix ?? null,
      api_scopes: data.api_scopes ?? null,
      full_access: data.full_access ?? (data.api_scopes === null),
      available_scopes: data.available_scopes ?? [],
    });
  }

  public toJSON(): DomainApiKeyData {
    return {
      has_key: this.has_key,
      api_key_prefix: this.api_key_prefix,
      api_scopes: this.api_scopes,
      full_access: this.full_access,
      available_scopes: this.available_scopes,
    };
  }
}

export type DomainApiKeyData = {
  has_key: boolean;
  api_key_prefix: string | null;
  api_scopes: string[] | null;
  full_access: boolean;
  available_scopes: string[];
};
