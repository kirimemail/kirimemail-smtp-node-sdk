export class Quota {
  public readonly current_quota: number;
  public readonly max_quota: number;
  public readonly usage_percentage: number;
  public readonly billing_mode?: string;
  public readonly configured?: boolean;
  public readonly hourly?: QuotaWindow;
  public readonly daily?: QuotaWindow;

  constructor(data: QuotaData) {
    this.current_quota = data.current_quota;
    this.max_quota = data.max_quota;
    this.usage_percentage = data.usage_percentage;
    this.billing_mode = data.billing_mode;
    this.configured = data.configured;
    this.hourly = data.hourly;
    this.daily = data.daily;
  }

  public static fromAPI(data: any): Quota {
    return new Quota({
      current_quota: data.current_quota,
      max_quota: data.max_quota,
      usage_percentage: data.usage_percentage,
      billing_mode: data.billing_mode,
      configured: data.configured,
      hourly: data.hourly,
      daily: data.daily,
    });
  }

  public toJSON(): QuotaData {
    const result: QuotaData = {
      current_quota: this.current_quota,
      max_quota: this.max_quota,
      usage_percentage: this.usage_percentage,
    };
    if (this.billing_mode !== undefined) result.billing_mode = this.billing_mode;
    if (this.configured !== undefined) result.configured = this.configured;
    if (this.hourly !== undefined) result.hourly = this.hourly;
    if (this.daily !== undefined) result.daily = this.daily;
    return result;
  }
}

export type QuotaWindow = {
  limit: number;
  used: number;
  remaining: number | null;
  reset_at: string;
};

export type QuotaData = {
  current_quota: number;
  max_quota: number;
  usage_percentage: number;
  billing_mode?: string;
  configured?: boolean;
  hourly?: QuotaWindow;
  daily?: QuotaWindow;
};
