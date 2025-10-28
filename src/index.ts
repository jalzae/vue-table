// Components
export { default as Table } from './components/Table.vue';

// Base Components
export { default as Button } from './components/base/Button.vue';
export { default as Icon } from './components/base/Icon.vue';
export { default as Empty } from './components/base/Empty.vue';
export { default as Pagination } from './components/base/Pagination.vue';
export { default as Toggle } from './components/base/Toggle.vue';

// Filter Components
export {
  SwitchFilter,
  FilterSelect,
  CurrencyFilter,
  DateFilter,
  DatePicker,
  CustomTextFilter,
  CustomNumberFilter,
  CustomDateFilter,
  FilterLabel,
  FilterCustom,
  EmailCampaignFilter,
  CampaignChildFilter,
} from './components/filters';

// Types
export type {
  TableColumn,
  TableFormat,
  TableBodyColumn,
  TableActionColumn,
  TableActionListItem,
  ButtonAction,
  FilterAction,
  FilterItem,
  TableEmptyState,
  TableConfig,
  PaginationData,
  TableState,
} from './types';

// Utils
export {
  formatNumber,
  formatDecimal,
  formatDate,
  getLang,
  debounce,
  throttle,
  deepClone,
  translate,
  parseAsArray,
  getUnique,
  isValidEmail,
  truncate,
  isEmpty,
  sleep,
  getIconForAction,
} from './utils/helpers';

// Install plugin function
import type { App } from 'vue';

export function install(app: App): void {
  // Can be extended for global registration if needed
}

export default {
  install,
};
