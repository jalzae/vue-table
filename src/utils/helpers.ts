/**
 * Format number with thousand separators
 */
export function formatNumber(value: number | string | null): string {
  if (value === null || value === '') return '0';

  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';

  return new Intl.NumberFormat('en-US').format(num);
}

/**
 * Format decimal number with currency
 */
export function formatDecimal(
  value: number | string | null,
  decimals: number = 2
): string {
  if (value === null || value === '') return '0';

  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';

  return num.toFixed(decimals);
}

/**
 * Format date to human-readable format
 */
export function formatDate(
  date: string | Date,
  type: 'date' | 'datetime' = 'datetime'
): string {
  if (!date) return '-';

  const d = new Date(date);
  const pad = (n: number): string => n.toString().padStart(2, '0');

  const day = pad(d.getDate());
  const month = pad(d.getMonth() + 1);
  const year = d.getFullYear();

  if (type === 'date') {
    return `${day}.${month}.${year}`;
  }

  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());

  return `${day}.${month}.${year} ${hours}:${minutes}`;
}

/**
 * Get language name from code
 */
export function getLang(lang: string): string {
  const langs: Record<string, string> = {
    en: 'English',
    de: 'German',
    fr: 'French',
    es: 'Spanish',
  };

  return langs[lang] || '';
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Deep clone object
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Translate key using i18n instance or fallback to key
 */
export function translate(
  key: string,
  i18n?: any,
  defaultValue?: string
): string {
  if (!i18n) return defaultValue || key;

  try {
    // Try to get translated value
    if (typeof i18n === 'function') {
      return i18n(key) || defaultValue || key;
    }
    if (i18n.t && typeof i18n.t === 'function') {
      return i18n.t(key) || defaultValue || key;
    }
  } catch {
    return defaultValue || key;
  }

  return defaultValue || key;
}

/**
 * Merge filter state
 */
export function mergeFilterData(parent: any, child: any): any {
  if (!parent) return child;

  return {
    ...parent,
    ...(child && {
      campaignField: child.field,
      campaignCondition: child.condition,
      campaignItems: child.items,
      campaignDropdownOpen: child.dropdownOpen,
    }),
  };
}

/**
 * Parse value as array
 */
export function parseAsArray(value: any): any[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (value && typeof value === 'object') {
    return Object.values(value);
  }

  if (typeof value === 'string') {
    return [value];
  }

  return [];
}

/**
 * Get unique items from array
 */
export function getUnique<T>(array: T[], key?: string): T[] {
  if (!key) {
    return [...new Set(array)];
  }

  const seen = new Set();
  return array.filter((item: any) => {
    const val = item[key];
    if (seen.has(val)) return false;
    seen.add(val);
    return true;
  });
}

/**
 * Validate email
 */
export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Truncate text
 */
export function truncate(text: string, length: number = 50): string {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

/**
 * Check if value is empty
 */
export function isEmpty(value: any): boolean {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === 'object' && Object.keys(value).length === 0)
  );
}

/**
 * Sleep for ms
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Get icon name from action
 */
export function getIconForAction(action: string): string {
  const iconMap: Record<string, string> = {
    edit: 'pencil',
    delete: 'trash',
    view: 'eye',
    download: 'download',
    upload: 'upload',
    add: 'plus',
    remove: 'x',
    search: 'search',
    filter: 'filter',
    sort: 'arrowupdown',
    close: 'x',
  };

  return iconMap[action] || action;
}
