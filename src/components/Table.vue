<template>
  <div :class="tableWrapperClass">
    <!-- Header with Title and Actions -->
    <div v-if="title || actionButtons.length > 0" class="table-header">
      <h2 v-if="title" class="table-title">{{ title }}</h2>
      <div v-if="actionButtons.length > 0" class="table-actions">
        <Button
          v-for="action in actionButtons"
          :key="action.id"
          :variant="action.variant || 'primary'"
          @click="$emit(action.event, $event)"
        >
          <Icon v-if="action.icon" :icon="action.icon" size="16" class="mr-1" />
          {{ action.label }}
        </Button>
      </div>
    </div>

    <!-- Search and Filter Bar -->
    <div v-if="showSearch || showFilter" class="table-toolbar">
      <div class="toolbar-left">
        <!-- Search Input -->
        <div v-if="showSearch" class="search-box">
          <Icon icon="search" size="16" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="searchPlaceholder"
            class="search-input"
            @input="debounceSearch"
          />
        </div>

        <!-- Filter Button -->
        <Button
          v-if="showFilter"
          variant="secondary"
          size="sm"
          @click="toggleFilterPanel"
        >
          <Icon icon="filter" size="16" class="mr-1" />
          Filter
        </Button>

        <!-- Clear Filters -->
        <Button
          v-if="showFilter && hasActiveFilters"
          variant="ghost"
          size="sm"
          @click="clearFilters"
        >
          Clear Filters
        </Button>
      </div>

      <div v-if="actionButtons.length > 0" class="toolbar-right">
        <Button
          v-for="action in actionButtons"
          :key="action.id"
          :variant="action.variant || 'secondary'"
          size="sm"
          @click="$emit(action.event, $event)"
        >
          <Icon v-if="action.icon" :icon="action.icon" size="16" />
          {{ action.label }}
        </Button>
      </div>
    </div>

    <!-- Filter Panel -->
    <div v-if="showFilter && isFilterPanelOpen" class="filter-panel">
      <div class="filter-panel-header">
        <h3>Add Filters</h3>
        <button class="filter-panel-close" @click="toggleFilterPanel">✕</button>
      </div>
      <div class="filter-panel-content">
        <!-- Show filter type buttons if no filter is being edited -->
        <div v-if="!editingFilterIndex && editingFilterIndex !== 0" class="filter-section">
          <p class="filter-info">Select a filter type to add filters to your data</p>
          <div class="filter-types">
            <button
              v-for="filterType in availableFilters"
              :key="filterType.id"
              class="filter-type-btn"
              @click="startEditingFilter(filterType)"
            >
              <Icon :icon="filterType.icon" size="16" />
              <span>{{ filterType.label }}</span>
            </button>
          </div>
        </div>

        <!-- Show filter UI for selected type -->
        <div v-if="editingFilterIndex !== null && editingFilterIndex !== undefined" class="filter-editor">
          <div class="filter-editor-header">
            <button class="filter-editor-back" @click="() => { editingFilterIndex = null; editingFilterType = ''; editingFilterLabel = ''; editingFilterValue = null; }">
              ← Back
            </button>
            <h4>{{ editingFilterLabel }}</h4>
          </div>

          <!-- Amount Filter -->
          <AmountFilter
            v-if="editingFilterType === 'amount'"
            :initialMinAmount="editingFilterValue?.min"
            :initialMaxAmount="editingFilterValue?.max"
            @apply="applyFilterValue"
          />

          <!-- Day Filter -->
          <DayFilter
            v-else-if="editingFilterType === 'day'"
            :initialDays="editingFilterValue"
            @apply="applyFilterValue"
          />

          <!-- Like Filter -->
          <LikeFilter
            v-else-if="editingFilterType === 'like'"
            :initialStatus="editingFilterValue?.status || 'any'"
            :initialMinLikes="editingFilterValue?.minLikes || 0"
            @apply="applyFilterValue"
          />

          <!-- Submission Filter -->
          <SubmissionFilter
            v-else-if="editingFilterType === 'submission'"
            :initialStatuses="editingFilterValue?.statuses"
            :initialFromDate="editingFilterValue?.fromDate"
            :initialToDate="editingFilterValue?.toDate"
            @apply="applyFilterValue"
          />

          <!-- Comment Filter -->
          <CommentFilter
            v-else-if="editingFilterType === 'comment'"
            :initialCountOperator="editingFilterValue?.countOperator || 'gte'"
            :initialCount="editingFilterValue?.count"
            :initialText="editingFilterValue?.text"
            :initialStatus="editingFilterValue?.status || 'all'"
            @apply="applyFilterValue"
          />

          <!-- Text Filter -->
          <TextFilter
            v-else-if="editingFilterType === 'text'"
            :initialValue="editingFilterValue || ''"
            @apply="applyFilterValue"
          />

          <!-- Number Filter -->
          <NumberFilter
            v-else-if="editingFilterType === 'number'"
            :initialOperator="editingFilterValue?.operator || 'equals'"
            :initialValue="editingFilterValue?.value"
            @apply="applyFilterValue"
          />

          <!-- Date Filter -->
          <DateFilterComponent
            v-else-if="editingFilterType === 'date'"
            :initialFromDate="editingFilterValue?.fromDate || ''"
            :initialToDate="editingFilterValue?.toDate || ''"
            @apply="applyFilterValue"
          />

          <!-- Select Filter -->
          <SelectFilter
            v-else-if="editingFilterType === 'select'"
            :initialValues="editingFilterValue || []"
            @apply="applyFilterValue"
          />

          <!-- Toggle Filter -->
          <ToggleFilter
            v-else-if="editingFilterType === 'toggle'"
            :initialValue="editingFilterValue || 'any'"
            @apply="applyFilterValue"
          />
        </div>
      </div>
    </div>

    <!-- Active Filters Display as Chips with Toggle -->
    <div v-if="showFilter && activeFilters.length > 0" class="active-filters-wrapper">
      <div class="active-filters-header">
        <span class="active-filters-count">{{ activeFilters.length }} Active Filter{{ activeFilters.length !== 1 ? 's' : '' }}</span>
      </div>
      <div class="active-filters">
        <div
          v-for="(filter, index) in activeFilters"
          :key="index"
          class="filter-chip"
          :class="{ 'filter-chip-disabled': !filter.enabled }"
        >
          <!-- Filter Toggle -->
          <button
            class="filter-chip-toggle"
            :title="`${filter.enabled ? 'Disable' : 'Enable'} filter`"
            @click="toggleFilterEnabled(index)"
          >
            <span class="toggle-icon">{{ filter.enabled ? '✓' : '○' }}</span>
          </button>

          <!-- Filter Label and Value - Clickable to Edit -->
          <div class="filter-chip-content" @click="editFilter(index)" :title="'Click to edit filter'">
            <span class="filter-chip-label">{{ filter.label }}</span>
            <span class="filter-chip-value">{{ getFilterValueDisplay(filter) }}</span>
          </div>

          <!-- Remove Button -->
          <button
            class="filter-chip-remove"
            @click="removeFilter(index)"
            aria-label="Remove filter"
            title="Remove filter"
          >
            ✕
          </button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div :class="tableContainerClass">
      <table class="table">
        <!-- Header -->
        <thead v-if="showHeader" class="table-head">
          <tr>
            <th
              v-for="(col, idx) in columns"
              :key="col.key || idx"
              :class="getColumnClass(col, col.key)"
              @click="col.sortable && handleSort(col)"
            >
              <div class="th-content">
                <span>{{ col.label }}</span>
                <Icon
                  v-if="col.sortable"
                  :icon="getSortIcon(col.key)"
                  size="14"
                  :class="['sort-icon', getSortIconClass(col.key)]"
                />
              </div>
            </th>
            <th v-if="actions.length > 0" class="table-actions-col">Actions</th>
          </tr>
        </thead>

        <!-- Body -->
        <tbody class="table-body">
          <!-- Loading State -->
          <tr v-if="loading">
            <td :colspan="columns.length + (actions.length > 0 ? 1 : 0)">
              <div class="loading-cell">
                <div class="spinner" />
                Loading...
              </div>
            </td>
          </tr>

          <!-- Empty State -->
          <tr v-else-if="rows.length === 0">
            <td :colspan="columns.length + (actions.length > 0 ? 1 : 0)">
              <Empty
                title="No Data"
                text="No records found. Try adjusting your filters."
              />
            </td>
          </tr>

          <!-- Data Rows -->
          <tr
            v-for="(row, rowIdx) in rows"
            v-else
            :key="row.id || rowIdx"
            class="table-row"
          >
            <td
              v-for="col in columns"
              :key="col.key"
              :class="getColumnClass(col)"
            >
              {{ getCellValue(row, col) }}
            </td>

            <!-- Actions Cell -->
            <td v-if="actions.length > 0" class="table-actions-cell">
              <div class="actions-group">
                <Button
                  v-for="action in actions"
                  :key="action.id"
                  variant="ghost"
                  size="sm"
                  :title="action.label"
                  @click="$emit(action.event, row)"
                >
                  <Icon :icon="action.icon || 'pencil'" size="16" />
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <Pagination
      v-if="showPagination && rows.length > 0"
      :total="total"
      :current-page="currentPage"
      :per-page="perPage"
      @update:current-page="handlePageChange"
      @update:per-page="handlePerPageChange"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import Button from './base/Button.vue';
import Icon from './base/Icon.vue';
import Empty from './base/Empty.vue';
import Pagination from './base/Pagination.vue';
import { debounce } from '../utils/helpers';
// Import filter components - Basic types
import TextFilter from './Filter/Text.vue';
import NumberFilter from './Filter/Number.vue';
import DateFilterComponent from './Filter/DateFilter.vue';
import SelectFilter from './Filter/Select.vue';
import ToggleFilter from './Filter/Toggle.vue';
// Import filter components - Advanced types
import AmountFilter from './Filter/Amount.vue';
import DayFilter from './Filter/Day.vue';
import LikeFilter from './Filter/Like.vue';
import SubmissionFilter from './Filter/Submission.vue';
import CommentFilter from './Filter/Comment.vue';

interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  class?: string;
  type?: string;
}

interface TableAction {
  id: string;
  label: string;
  event: string;
  icon?: string;
  variant?: string;
}

interface FilterType {
  id: string;
  label: string;
  icon: string;
}

interface TableRow {
  id?: string | number;
  [key: string]: any;
}

export default defineComponent({
  name: 'JalzTable',
  components: {
    Button,
    Icon,
    Empty,
    Pagination,
    TextFilter,
    NumberFilter,
    DateFilterComponent,
    SelectFilter,
    ToggleFilter,
    AmountFilter,
    DayFilter,
    LikeFilter,
    SubmissionFilter,
    CommentFilter,
  },
  props: {
    columns: {
      type: Array as PropType<TableColumn[]>,
      required: true,
    },
    rows: {
      type: Array as PropType<TableRow[]>,
      required: true,
    },
    title: {
      type: String,
      default: '',
    },
    showHeader: {
      type: Boolean,
      default: true,
    },
    showSearch: {
      type: Boolean,
      default: false,
    },
    searchPlaceholder: {
      type: String,
      default: 'Search...',
    },
    showFilter: {
      type: Boolean,
      default: false,
    },
    loading: {
      type: Boolean,
      default: false,
    },
    showPagination: {
      type: Boolean,
      default: false,
    },
    total: {
      type: Number,
      default: 0,
    },
    currentPage: {
      type: Number,
      default: 1,
    },
    perPage: {
      type: Number,
      default: 10,
    },
    actions: {
      type: Array as PropType<TableAction[]>,
      default: () => [],
    },
    actionButtons: {
      type: Array as PropType<TableAction[]>,
      default: () => [],
    },
    sortBy: {
      type: String,
      default: '',
    },
    sortOrder: {
      type: String as PropType<'asc' | 'desc'>,
      default: 'asc',
    },
    customClass: {
      type: String,
      default: '',
    },
    striped: {
      type: Boolean,
      default: false,
    },
    hoverable: {
      type: Boolean,
      default: true,
    },
    compact: {
      type: Boolean,
      default: false,
    },
    filterableColumns: {
      type: Array as PropType<string[]>,
      default: () => [],
    },
    enableAutoFetch: {
      type: Boolean,
      default: false,
    },
    onFetchData: {
      type: Function as PropType<(filters: any[]) => void>,
      default: null,
    },
    availableFilters: {
      type: Array as PropType<FilterType[]>,
      default: () => [
        { id: 'text', label: 'Text', icon: 'search' },
        { id: 'number', label: 'Number', icon: 'filter' },
        { id: 'date', label: 'Date', icon: 'filter' },
        { id: 'select', label: 'Select', icon: 'filter' },
        { id: 'toggle', label: 'Toggle', icon: 'filter' },
        { id: 'amount', label: 'Amount 💰', icon: 'filter' },
        { id: 'day', label: 'Day 📅', icon: 'filter' },
        { id: 'like', label: 'Like ❤️', icon: 'filter' },
        { id: 'submission', label: 'Submission 📨', icon: 'filter' },
        { id: 'comment', label: 'Comment 💬', icon: 'filter' },
      ],
    },
  },
  emits: [
    'search',
    'filter',
    'sort',
    'page-change',
    'per-page-change',
    'row-click',
  ],
  data() {
    return {
      searchQuery: '',
      activeFilters: [] as Array<{ key: string; label: string; value: any; type?: string; enabled?: boolean }>,
      isFilterPanelOpen: false,
      debouncedSearch: null as any,
      debouncedFilterFetch: null as any,
      // Filter editing state
      editingFilterIndex: null as number | null,
      editingFilterType: '',
      editingFilterLabel: '',
      editingFilterValue: null as any,
    };
  },
  computed: {
    tableWrapperClass(): string {
      return `table-wrapper ${this.customClass}`;
    },
    tableContainerClass(): string {
      const classes = ['table-container'];
      if (this.striped) classes.push('table-striped');
      if (this.hoverable) classes.push('table-hoverable');
      if (this.compact) classes.push('table-compact');
      return classes.join(' ');
    },
    hasActiveFilters(): boolean {
      return this.activeFilters.length > 0;
    },
  },
  watch: {
    sortBy() {
      this.$emit('sort', { field: this.sortBy, order: this.sortOrder });
    },
  },
  mounted() {
    this.debouncedSearch = debounce(() => {
      this.$emit('search', this.searchQuery);
    }, 300);

    this.debouncedFilterFetch = debounce(() => {
      this.fetchDataWithFilters();
    }, 500);
  },
  methods: {
    debounceSearch() {
      this.debouncedSearch();
    },
    toggleFilterPanel() {
      this.isFilterPanelOpen = !this.isFilterPanelOpen;
      // Reset editing state when closing the panel
      if (!this.isFilterPanelOpen) {
        this.editingFilterIndex = null;
        this.editingFilterType = '';
        this.editingFilterLabel = '';
        this.editingFilterValue = null;
      }
    },
    startEditingFilter(filterType: { id: string; label: string; icon: string }) {
      // Start editing a new filter
      this.editingFilterIndex = this.activeFilters.length; // Index for new filter
      this.editingFilterType = filterType.id;
      this.editingFilterLabel = filterType.label;
      this.editingFilterValue = null;
      this.isFilterPanelOpen = true; // Open the filter panel
    },
    editFilter(index: number) {
      // Edit an existing filter by opening the filter panel with current values
      const filter = this.activeFilters[index];
      if (!filter) return;

      this.editingFilterIndex = index;
      this.editingFilterType = filter.type;
      this.editingFilterLabel = filter.label;
      this.editingFilterValue = filter.value;
      this.isFilterPanelOpen = true; // Open the filter panel
    },
    applyFilterValue(value: any) {
      // Apply the filter value when user clicks "Apply" in filter component
      const filterIndex = this.editingFilterIndex;
      const filterType = this.editingFilterType;
      const filterLabel = this.editingFilterLabel;

      if (filterIndex !== null && filterIndex !== undefined) {
        if (filterIndex === this.activeFilters.length) {
          // New filter
          const newFilter = {
            key: `${filterType}_${Date.now()}`,
            label: filterLabel,
            value: value,
            type: filterType,
            enabled: true,
          };
          this.activeFilters.push(newFilter);
        } else {
          // Existing filter - update value
          this.activeFilters[filterIndex].value = value;
        }

        this.$emit('filter', this.activeFilters);

        // Trigger fetch if auto-fetch is enabled
        if (this.enableAutoFetch) {
          this.debouncedFilterFetch();
        }
      }

      // Reset editing state
      this.editingFilterIndex = null;
      this.editingFilterType = '';
      this.editingFilterLabel = '';
      this.editingFilterValue = null;
    },
    handleSort(column: TableColumn) {
      if (!column.sortable) return;

      // If clicking a different column, start with 'asc'
      if (this.sortBy !== column.key) {
        this.$emit('sort', {
          field: column.key,
          order: 'asc',
        });
      }
      // If clicking the same column, cycle: asc -> desc -> clear
      else {
        if (this.sortOrder === 'asc') {
          this.$emit('sort', {
            field: column.key,
            order: 'desc',
          });
        } else if (this.sortOrder === 'desc') {
          // Clear sorting
          this.$emit('sort', {
            field: '',
            order: 'asc',
          });
        }
      }
    },
    handlePageChange(page: number) {
      this.$emit('page-change', page);
    },
    handlePerPageChange(perPage: number) {
      this.$emit('per-page-change', perPage);
    },
    addFilter(filter: { key: string; label: string; value: any }) {
      this.activeFilters.push(filter);
      this.$emit('filter', this.activeFilters);
    },
    removeFilter(index: number) {
      this.activeFilters.splice(index, 1);
      this.$emit('filter', this.activeFilters);
      // Trigger fetch if auto-fetch is enabled
      if (this.enableAutoFetch) {
        this.debouncedFilterFetch();
      }
    },
    clearFilters() {
      this.activeFilters = [];
      this.$emit('filter', this.activeFilters);
      // Trigger fetch if auto-fetch is enabled
      if (this.enableAutoFetch) {
        this.debouncedFilterFetch();
      }
    },
    getCellValue(row: TableRow, col: TableColumn): string {
      const value = row[col.key];

      if (col.type === 'date') {
        return new Date(value).toLocaleDateString();
      }

      if (col.type === 'boolean') {
        return value ? 'Yes' : 'No';
      }

      if (value === null || value === undefined) {
        return '-';
      }

      return String(value);
    },
    getColumnClass(col: TableColumn, colKey?: string): string {
      const classes = ['table-cell'];
      if (col.class) classes.push(col.class);
      if (col.sortable) {
        classes.push('sortable');
        // Add active class if this column is currently sorted
        if (colKey && this.sortBy === colKey) {
          classes.push('sort-active');
        }
      }
      return classes.join(' ');
    },
    getSortIcon(key: string): string {
      if (this.sortBy !== key) return 'arrowupdown';
      return this.sortOrder === 'asc' ? 'arrowup' : 'arrowdown';
    },
    getSortIconClass(key: string): string {
      if (this.sortBy === key) {
        return 'sort-icon-active';
      }
      return 'sort-icon-inactive';
    },
    toggleFilterEnabled(index: number) {
      if (this.activeFilters[index]) {
        this.activeFilters[index].enabled = !this.activeFilters[index].enabled;
        this.$emit('filter', this.activeFilters);
        // Trigger fetch if auto-fetch is enabled
        if (this.enableAutoFetch) {
          this.debouncedFilterFetch();
        }
      }
    },
    getFilterValueDisplay(filter: any): string {
      if (!filter.value) return '';

      // Handle basic types
      if (filter.type === 'text') {
        return `Text: ${filter.value}`;
      }

      if (filter.type === 'number') {
        if (typeof filter.value === 'object') {
          return `${filter.value.operator}: ${filter.value.value}`;
        }
        return `Number: ${filter.value}`;
      }

      if (filter.type === 'date') {
        if (typeof filter.value === 'object') {
          return `Date: ${filter.value.fromDate} to ${filter.value.toDate}`;
        }
        return `Date: ${filter.value}`;
      }

      if (filter.type === 'select') {
        if (Array.isArray(filter.value)) {
          return `Selected: ${filter.value.join(', ')}`;
        }
        return `Select: ${filter.value}`;
      }

      if (filter.type === 'toggle') {
        return `Toggle: ${filter.value === true ? 'Enabled' : filter.value === false ? 'Disabled' : 'Any'}`;
      }

      if (filter.type === 'amount') {
        if (typeof filter.value === 'object') {
          return `Amount: ${filter.value.min || '0'} - ${filter.value.max || '∞'}`;
        }
        return `Amount: ${filter.value}`;
      }

      if (filter.type === 'day') {
        if (Array.isArray(filter.value)) {
          return `Days: ${filter.value.join(', ')}`;
        }
        return `Days: ${filter.value}`;
      }

      if (filter.type === 'like') {
        if (typeof filter.value === 'object') {
          return `Likes: ${filter.value.status}, Min: ${filter.value.minLikes || 0}`;
        }
        return `Likes: ${filter.value}`;
      }

      if (filter.type === 'submission') {
        if (typeof filter.value === 'object') {
          return `Submission: ${filter.value.statuses?.join(', ') || 'All'}`;
        }
        return `Submission: ${filter.value}`;
      }

      if (filter.type === 'comment') {
        if (typeof filter.value === 'object') {
          return `Comments ${filter.value.countOperator}: ${filter.value.count}`;
        }
        return `Comments: ${filter.value}`;
      }

      // Fallback for array values
      if (Array.isArray(filter.value)) {
        return filter.value.join(', ');
      }

      // Fallback for object values
      if (typeof filter.value === 'object') {
        return JSON.stringify(filter.value).substring(0, 50);
      }

      return String(filter.value);
    },
    fetchDataWithFilters() {
      if (this.onFetchData && typeof this.onFetchData === 'function') {
        const enabledFilters = this.activeFilters.filter(f => f.enabled !== false);
        this.onFetchData(enabledFilters);
      }
    },
  },
});
</script>

<style scoped>
@import '../styles/variables.css';

.table-wrapper {
  width: 100%;
  background-color: var(--color-bg);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

/* Header */
.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
  gap: var(--spacing-lg);
}

.table-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  margin: 0;
}

.table-actions {
  display: flex;
  gap: var(--spacing-md);
}

/* Toolbar */
.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md) var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

/* Search */
.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: var(--spacing-md);
  color: var(--color-text-tertiary);
  pointer-events: none;
}

.search-input {
  padding: var(--spacing-sm) var(--spacing-md) var(--spacing-sm) calc(var(--spacing-md) + 24px);
  min-width: 250px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  transition: border-color var(--transition-fast);
}

.search-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

/* Active Filters */
.active-filters-wrapper {
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
  background-color: var(--color-bg-secondary);
}

.active-filters-header {
  margin-bottom: var(--spacing-md);
}

.active-filters-count {
  display: inline-block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-primary);
  color: white;
  border-radius: var(--radius-md);
}

.active-filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-md);
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-primary);
  color: white;
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  transition: all var(--transition-fast);
  box-shadow: 0 2px 4px rgba(173, 81, 96, 0.2);
}

.filter-chip:hover {
  box-shadow: 0 4px 8px rgba(173, 81, 96, 0.3);
  transform: translateY(-1px);
}

.filter-chip-disabled {
  opacity: 0.6;
  background-color: var(--color-text-secondary);
}

.filter-chip-toggle {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  transition: all var(--transition-fast);
}

.filter-chip-toggle:hover {
  transform: scale(1.2);
}

.toggle-icon {
  display: inline-block;
}

.filter-chip-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-chip-content:hover {
  opacity: 0.8;
  transform: scale(1.02);
}

.filter-chip-label {
  margin: 0;
  font-weight: var(--font-weight-semibold);
}

.filter-chip-value {
  margin: 0;
  font-size: var(--font-size-xs);
  opacity: 0.9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}

.filter-chip-remove {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0;
  font-size: var(--font-size-sm);
  opacity: 0.8;
  transition: opacity var(--transition-fast);
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.filter-chip-remove:hover {
  opacity: 1;
}

/* Filter Panel */
.filter-panel {
  background-color: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-top: none;
  padding: var(--spacing-lg);
  animation: slideDown 200ms ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.filter-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}

.filter-panel-header h3 {
  margin: 0;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
}

.filter-panel-close {
  background: none;
  border: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  font-size: var(--font-size-lg);
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color var(--transition-fast);
}

.filter-panel-close:hover {
  color: var(--color-text);
}

.filter-panel-content {
  max-height: 400px;
  overflow-y: auto;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.filter-info {
  margin: 0;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  text-align: center;
}

.filter-types {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--spacing-md);
}

.filter-type-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  background-color: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: var(--font-size-sm);
  color: var(--color-text);
  transition: all var(--transition-fast);
  font-weight: var(--font-weight-medium);
}

.filter-type-btn:hover {
  background-color: var(--color-primary-light);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.filter-type-btn:active {
  transform: scale(0.98);
}

/* Filter Editor */
.filter-editor {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  animation: slideDown 200ms ease-out;
}

.filter-editor-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}

.filter-editor-back {
  background: none;
  border: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex-shrink: 0;
}

.filter-editor-back:hover {
  background-color: var(--color-bg);
  color: var(--color-text);
}

.filter-editor-header h4 {
  margin: 0;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  flex: 1;
}

/* Table Container */
.table-container {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  background-color: var(--color-bg);
}

/* Table Head */
.table-head {
  background-color: var(--color-primary);
  color: white;
  font-weight: var(--font-weight-semibold);
}

.table-head th {
  padding: var(--spacing-md);
  text-align: left;
  font-size: var(--font-size-sm);
  border-bottom: 1px solid var(--color-border);
}

.th-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-sm);
}

.table-head th.sortable {
  cursor: pointer;
  user-select: none;
}

.table-head th.sortable:hover {
  background-color: var(--color-primary-dark);
}

.sort-icon {
  transition: all var(--transition-fast);
  display: inline-flex;
  align-items: center;
}

.sort-icon-inactive {
  opacity: 0.5;
  color: rgba(255, 255, 255, 0.5);
}

.sort-icon-active {
  opacity: 1;
  color: white;
}

.table-head th.sortable:hover .sort-icon-inactive {
  opacity: 0.8;
}

/* Sort active header styling */
.table-head th.sort-active {
  background-color: var(--color-primary-dark);
  position: relative;
}

.table-head th.sort-active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background-color: white;
}

.table-actions-col {
  width: 100px;
  text-align: center;
}

/* Table Body */
.table-body {
  background-color: var(--color-bg);
}

.table-row {
  border-bottom: 1px solid var(--color-border);
  transition: background-color var(--transition-fast);
}

.table-container.table-hoverable .table-row:hover {
  background-color: var(--color-bg-secondary);
}

.table-container.table-striped .table-row:nth-child(even) {
  background-color: var(--color-bg-secondary);
}

.table-cell {
  padding: var(--spacing-md);
  font-size: var(--font-size-sm);
}

.table-container.table-compact .table-cell {
  padding: var(--spacing-sm);
}

/* Loading State */
.loading-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-md);
  padding: var(--spacing-xl);
  color: var(--color-text-secondary);
}

.spinner {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Actions Cell */
.table-actions-cell {
  text-align: center;
  padding: var(--spacing-sm);
}

.actions-group {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xs);
}

/* Responsive */
@media (max-width: 768px) {
  .table-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .table-toolbar {
    flex-direction: column;
  }

  .toolbar-left,
  .toolbar-right {
    width: 100%;
  }

  .search-input {
    min-width: 100%;
  }

  .table-container {
    border-radius: var(--radius-md);
  }
}

/* Utilities */
.mr-1 {
  margin-right: var(--spacing-sm);
}
</style>
