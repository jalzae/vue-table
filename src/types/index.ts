export interface TableColumn {
  name: string;
  model: string;
  sort?: 'all' | 'asc' | 'desc';
  sub?: string;
  subClass?: string;
}

export interface TableBodyColumn extends TableColumn {
  type?: 'text' | 'list' | 'increment' | 'stringArr' | 'image' | 'lang' | 'bool' | 'datetime' | 'date' | 'html' | 'number' | 'decimal' | 'form' | 'custom';
  class?: string;
  display?: any[];
  tooltip?: boolean;
  action?: string;
  form?: any;
  forms?: string;
  open?: string;
  rowclass?: string;
}

export interface TableActionColumn {
  action: string;
  icon?: string;
  text: string;
  variant?: string;
  class?: string;
  model?: string;
}

export interface TableActionListItem {
  action: string;
  icon?: string;
  text: string;
  model?: string;
  class?: string;
  disabled?: boolean;
}

export interface TableFormat {
  header: TableColumn[];
  body: TableBodyColumn[];
  action?: TableActionColumn[];
  actionList?: TableActionListItem[];
}

export interface ButtonAction {
  action: string;
  text: string;
  type?: 'button' | 'dropdown';
  variant?: string;
  class?: string;
  icon?: string;
  open?: boolean;
  list?: any[];
}

export interface FilterAction {
  action: string;
  value?: any;
  list: any[];
  emptyLabel?: string;
  class?: string;
  classHoverItem?: string;
}

export interface FilterItem {
  text: string;
  key: string;
  display?: 'label' | 'line' | 'dropright' | 'custom' | 'function' | string;
  display_text?: string;
  type?: string;
  class?: string;
  include?: boolean;
  items?: any[];
  list?: any[];
  label?: string;
  toggle?: 'switch' | 'text';
  isSearch?: boolean;
  placeSearch?: string;
  action?: string;
  list_child?: any[];
  operator?: any;
}

export interface TableEmptyState {
  title: string;
  text: string;
  img?: string;
  Button?: boolean;
  action?: string;
  class?: string;
}

export interface TableConfig {
  locale?: 'en' | 'de' | string;
  theme?: 'light' | 'dark';
  perPage?: number;
  enableSearch?: boolean;
  enableFilter?: boolean;
  enablePagination?: boolean;
}

export interface PaginationData {
  page: number;
  per_page: number;
}

export interface TableState {
  currentPage: number;
  perPage: number;
  totalPage: number;
  filterName?: string;
  savedFilter?: FilterItem[];
}
