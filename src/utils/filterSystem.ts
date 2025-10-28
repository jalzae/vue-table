/**
 * Filter System Utility
 * Provides comprehensive filtering, API integration, and data fetching capabilities
 */

export interface FilterConfig {
  key: string;
  label: string;
  value: any;
  type?: string;
  operator?: string;
  enabled?: boolean;
}

export interface FilterQueryParams {
  [key: string]: any;
}

export interface FilterApiOptions {
  endpoint: string;
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  transformQuery?: (filters: FilterConfig[]) => FilterQueryParams;
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
}

/**
 * Convert filters to API query parameters
 */
export function filtersToQuery(filters: FilterConfig[]): FilterQueryParams {
  const query: FilterQueryParams = {};

  filters.forEach((filter) => {
    if (!filter.enabled && filter.enabled !== undefined) {
      return; // Skip disabled filters
    }

    const key = filter.key || filter.label;

    switch (filter.type) {
      case 'amount':
        if (filter.operator === 'between') {
          query[`${key}_min`] = filter.value?.[0];
          query[`${key}_max`] = filter.value?.[1];
        } else {
          query[`${key}_${filter.operator || 'equals'}`] = filter.value;
        }
        break;

      case 'day':
        if (Array.isArray(filter.value) && filter.value.length > 0) {
          query[key] = filter.value.join(',');
        }
        break;

      case 'like':
        if (filter.value?.status && filter.value.status !== 'any') {
          query[`${key}_status`] = filter.value.status;
          if (filter.value.minLikes) {
            query[`${key}_minCount`] = filter.value.minLikes;
          }
        }
        break;

      case 'submission':
        if (filter.value?.statuses && filter.value.statuses.length > 0) {
          query[`${key}_statuses`] = filter.value.statuses.join(',');
        }
        if (filter.value?.fromDate) {
          query[`${key}_from`] = filter.value.fromDate;
        }
        if (filter.value?.toDate) {
          query[`${key}_to`] = filter.value.toDate;
        }
        break;

      case 'comment':
        if (filter.value?.countOperator && filter.value.count !== undefined) {
          if (filter.value.countOperator === 'between') {
            query[`${key}_minComments`] = filter.value.count[0];
            query[`${key}_maxComments`] = filter.value.count[1];
          } else {
            query[`${key}_comments_${filter.value.countOperator}`] = filter.value.count;
          }
        }
        if (filter.value?.text) {
          query[`${key}_text`] = filter.value.text;
        }
        if (filter.value?.status && filter.value.status !== 'all') {
          query[`${key}_status`] = filter.value.status;
        }
        break;

      case 'date':
        if (filter.operator === 'between') {
          query[`${key}_start`] = filter.value?.[0];
          query[`${key}_end`] = filter.value?.[1];
        } else {
          query[`${key}_${filter.operator || 'equals'}`] = filter.value;
        }
        break;

      case 'number':
        if (filter.operator === 'between') {
          query[`${key}_min`] = filter.value?.[0];
          query[`${key}_max`] = filter.value?.[1];
        } else {
          query[`${key}_${filter.operator || 'equals'}`] = filter.value;
        }
        break;

      case 'text':
        query[`${key}_${filter.operator || 'contains'}`] = filter.value;
        break;

      case 'select':
        query[`${key}_${filter.operator || 'equals'}`] = filter.value;
        break;

      case 'boolean':
        query[key] = filter.value === 'true' || filter.value === true;
        break;

      default:
        query[key] = filter.value;
    }
  });

  return query;
}

/**
 * Fetch data with filters applied
 */
export async function fetchWithFilters(
  filters: FilterConfig[],
  options: FilterApiOptions
): Promise<any> {
  try {
    const queryParams = options.transformQuery
      ? options.transformQuery(filters)
      : filtersToQuery(filters);

    const method = options.method || 'GET';
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    let url = options.endpoint;
    let fetchOptions: RequestInit = {
      method,
      headers,
    };

    if (method === 'GET') {
      const queryString = new URLSearchParams(queryParams).toString();
      url = queryString ? `${url}?${queryString}` : url;
    } else if (method === 'POST') {
      fetchOptions.body = JSON.stringify(queryParams);
    }

    const response = await fetch(url, fetchOptions);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    if (options.onSuccess) {
      options.onSuccess(data);
    }

    return data;
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    if (options.onError) {
      options.onError(err);
    }
    throw err;
  }
}

/**
 * Validate filters before sending to API
 */
export function validateFilters(filters: FilterConfig[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  filters.forEach((filter, index) => {
    if (!filter.label) {
      errors.push(`Filter ${index}: label is required`);
    }

    if (filter.value === null || filter.value === undefined) {
      // Skip validation for disabled filters
      if (filter.enabled === false) return;
      errors.push(`Filter ${index} (${filter.label}): value is required`);
    }

    if (filter.type === 'amount' && filter.operator === 'between') {
      if (!Array.isArray(filter.value) || filter.value.length !== 2) {
        errors.push(`Filter ${index} (${filter.label}): between operator requires [min, max] array`);
      }
    }

    if (filter.type === 'day' && Array.isArray(filter.value)) {
      const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const invalidDays = filter.value.filter(d => !validDays.includes(d));
      if (invalidDays.length > 0) {
        errors.push(`Filter ${index} (${filter.label}): invalid days: ${invalidDays.join(', ')}`);
      }
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Build a human-readable filter description
 */
export function getFilterDescription(filter: FilterConfig): string {
  const label = filter.label;

  if (!filter.value) {
    return `${label}: (no value)`;
  }

  switch (filter.type) {
    case 'amount':
      if (filter.operator === 'between') {
        return `${label}: $${filter.value[0]} to $${filter.value[1]}`;
      }
      return `${label} ${filter.operator || 'equals'} $${filter.value}`;

    case 'day':
      if (Array.isArray(filter.value)) {
        return `${label}: ${filter.value.join(', ')}`;
      }
      return `${label}: ${filter.value}`;

    case 'like':
      if (filter.value?.status && filter.value.status !== 'any') {
        return `${label}: ${filter.value.status}${filter.value.minLikes ? ` (min: ${filter.value.minLikes})` : ''}`;
      }
      return `${label}: (any)`;

    case 'submission':
      if (filter.value?.statuses) {
        return `${label}: ${filter.value.statuses.join(', ')}`;
      }
      return `${label}: (no statuses)`;

    case 'comment':
      if (filter.value?.countOperator === 'between') {
        return `${label}: ${filter.value.count[0]} to ${filter.value.count[1]} comments`;
      }
      return `${label} ${filter.value.countOperator || 'gte'} ${filter.value.count} comments`;

    case 'date':
      if (filter.operator === 'between') {
        return `${label}: ${filter.value[0]} to ${filter.value[1]}`;
      }
      return `${label} ${filter.operator || 'equals'} ${filter.value}`;

    default:
      return `${label}: ${filter.value}`;
  }
}

/**
 * Create a filter configuration from user input
 */
export function createFilter(
  label: string,
  type: string,
  value: any,
  options: Partial<FilterConfig> = {}
): FilterConfig {
  return {
    key: options.key || label.toLowerCase().replace(/\s+/g, '_'),
    label,
    value,
    type,
    enabled: options.enabled !== false,
    operator: options.operator,
  };
}

/**
 * Compose multiple filters with AND logic
 */
export function composeFilters(...filters: FilterConfig[]): FilterConfig[] {
  return filters.filter(f => f !== null && f !== undefined);
}
