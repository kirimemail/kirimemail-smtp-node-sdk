/**
 * An additional API token of the authenticated user.
 *
 * The secret is only ever returned when the token is created or regenerated;
 * this model exposes the prefix so an existing token can be identified.
 */
export class UserApiToken {
  public readonly id: number;
  public readonly name: string;
  /** First characters of the token, for identification only */
  public readonly token_prefix: string;
  /** Assigned permission scopes; null means unrestricted */
  public readonly scopes: string[] | null;
  /** Domain allowlist; null means all of the user's domains */
  public readonly domains: string[] | null;
  /** True when the token may access all domains */
  public readonly full_domain_access: boolean;
  public readonly full_access: boolean;
  public readonly is_active: boolean;
  public readonly expires_at: string | null;
  public readonly last_used_at: string | null;
  /** All scopes that can be assigned */
  public readonly available_scopes: string[];

  constructor(data: UserApiTokenData) {
    this.id = data.id;
    this.name = data.name;
    this.token_prefix = data.token_prefix;
    this.scopes = data.scopes;
    this.domains = data.domains;
    this.full_domain_access = data.full_domain_access;
    this.full_access = data.full_access;
    this.is_active = data.is_active;
    this.expires_at = data.expires_at;
    this.last_used_at = data.last_used_at;
    this.available_scopes = data.available_scopes;
  }

  public static fromAPI(data: any): UserApiToken {
    return new UserApiToken({
      id: data.id,
      name: data.name ?? '',
      token_prefix: data.token_prefix ?? '',
      scopes: data.scopes ?? null,
      domains: data.domains ?? null,
      full_domain_access: data.full_domain_access ?? (data.domains === null),
      full_access: data.full_access ?? false,
      is_active: data.is_active ?? true,
      expires_at: data.expires_at ?? null,
      last_used_at: data.last_used_at ?? null,
      available_scopes: data.available_scopes ?? [],
    });
  }

  public toJSON(): UserApiTokenData {
    return {
      id: this.id,
      name: this.name,
      token_prefix: this.token_prefix,
      scopes: this.scopes,
      domains: this.domains,
      full_domain_access: this.full_domain_access,
      full_access: this.full_access,
      is_active: this.is_active,
      expires_at: this.expires_at,
      last_used_at: this.last_used_at,
      available_scopes: this.available_scopes,
    };
  }
}

export type UserApiTokenData = {
  id: number;
  name: string;
  token_prefix: string;
  scopes: string[] | null;
  domains: string[] | null;
  full_domain_access: boolean;
  full_access: boolean;
  is_active: boolean;
  expires_at: string | null;
  last_used_at: string | null;
  available_scopes: string[];
};
