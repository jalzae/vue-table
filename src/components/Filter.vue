<template>
  <div class="filter-container">
    <!-- Filter Header -->
    <div class="filter-header">
      <h3 class="filter-title">
        <Icon icon="filter" size="18" class="mr-2" />
        Filters
      </h3>
      <div class="filter-header-actions">
        <button
          v-if="hasActiveFilters"
          class="filter-clear-btn"
          @click="clearAllFilters"
          title="Clear all filters"
        >
          <Icon icon="x" size="16" class="mr-1" />
          Clear All
        </button>
      </div>
    </div>

    <!-- Add Filter Dropdown -->
    <div class="filter-add-section">
      <div class="filter-dropdown-wrapper">
        <button class="filter-add-btn" @click="toggleFilterDropdown">
          <Icon icon="plus" size="16" class="mr-2" />
          Add Filter
          <Icon
            :icon="showFilterDropdown ? 'chevronup' : 'chevrondown'"
            size="16"
            class="ml-auto"
          />
        </button>

        <!-- Filter Dropdown Menu -->
        <transition name="dropdown-fade">
          <div v-if="showFilterDropdown" class="filter-dropdown-menu">
            <div class="filter-dropdown-header">
              <input
                v-model="filterSearchQuery"
                type="text"
                class="filter-dropdown-search"
                placeholder="Search filters..."
              />
            </div>

            <div class="filter-dropdown-body">
              <div v-if="filteredColumnList.length === 0" class="filter-no-results">
                No filters found
              </div>

              <div
                v-for="column in filteredColumnList"
                :key="column.key"
                class="filter-dropdown-item"
                @click="addFilter(column)"
              >
                <div class="filter-item-content">
                  <div class="filter-item-label">{{ column.label }}</div>
                  <div class="filter-item-type">
                    <span class="filter-type-badge" :class="`type-${getColumnType(column)}`">
                      {{ getColumnType(column) }}
                    </span>
                  </div>
                </div>
                <Icon icon="plus" size="16" class="filter-item-icon" />
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- Active Filters List -->
    <div v-if="hasActiveFilters" class="active-filters-section">
      <div class="filters-count">
        <span class="badge">{{ activeFilters.length }} Active</span>
      </div>

      <div
        v-for="(filter, index) in activeFilters"
        :key="`${filter.column}-${index}`"
        class="filter-item-card"
      >
        <!-- Filter Column and Type Display -->
        <div class="filter-header-info">
          <div class="filter-column-info">
            <span class="filter-column-label">{{ getColumnLabel(filter.column) }}</span>
            <span class="filter-type-badge" :class="`type-${filter.type}`">
              {{ filter.type }}
            </span>
          </div>
          <button
            class="filter-remove-btn"
            @click="removeFilter(index)"
            title="Remove filter"
          >
            <Icon icon="trash" size="16" />
          </button>
        </div>

        <!-- Filter Inputs -->
        <div class="filter-controls">
          <!-- Operator Selector -->
          <select
            v-model="filter.operator"
            class="filter-input filter-operator"
            @change="emitFilters"
          >
            <option v-for="op in getOperatorsForType(filter.type)" :key="op.value" :value="op.value">
              {{ op.label }}
            </option>
          </select>

          <!-- Dynamic Value Input based on Type -->
          <div class="filter-value-container">
            <!-- Text Input -->
            <input
              v-if="filter.type === 'text'"
              v-model="filter.value"
              type="text"
              class="filter-input filter-value"
              :placeholder="`Enter ${getColumnLabel(filter.column)}`"
              @input="emitFilters"
            />

            <!-- Number Input -->
            <input
              v-else-if="filter.type === 'number'"
              v-model.number="filter.value"
              type="number"
              class="filter-input filter-value"
              placeholder="Enter number"
              @input="emitFilters"
            />

            <!-- Date Input -->
            <input
              v-else-if="filter.type === 'date'"
              v-model="filter.value"
              type="date"
              class="filter-input filter-value"
              @change="emitFilters"
            />

            <!-- Select/Dropdown Input -->
            <select
              v-else-if="filter.type === 'select'"
              v-model="filter.value"
              class="filter-input filter-value"
              @change="emitFilters"
            >
              <option value="">Select value...</option>
              <option
                v-for="val in getSelectOptions(filter.column)"
                :key="`${val}`"
                :value="val"
              >
                {{ val }}
              </option>
            </select>

            <!-- Boolean Input -->
            <select
              v-else-if="filter.type === 'boolean'"
              v-model="filter.value"
              class="filter-input filter-value"
              @change="emitFilters"
            >
              <option value="">Select value...</option>
              <option value="true">Yes / True</option>
              <option value="false">No / False</option>
            </select>

            <!-- Between Range Input (for between operator) -->
            <template v-else-if="filter.operator === 'between' && filter.type === 'number'">
              <input
                v-model.number="filter.value[0]"
                type="number"
                class="filter-input filter-value-range"
                placeholder="Min"
                @input="emitFilters"
              />
              <span class="filter-range-separator">to</span>
              <input
                v-model.number="filter.value[1]"
                type="number"
                class="filter-input filter-value-range"
                placeholder="Max"
                @input="emitFilters"
              />
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="filter-empty-state">
      <Icon icon="filter" size="32" class="filter-empty-icon" />
      <p class="filter-empty-text">No filters applied yet</p>
      <p class="filter-empty-hint">Click "Add Filter" to create your first filter</p>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import Icon from './base/Icon.vue';

interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  class?: string;
  type?: string;
}

interface FilterConfig {
  column: string;
  operator: string;
  value: any;
  type: string;
}

interface Operator {
  label: string;
  value: string;
}

export default defineComponent({
  name: 'Filter',
  components: {
    Icon,
  },
  props: {
    columns: {
      type: Array as PropType<TableColumn[]>,
      required: true,
    },
    rows: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
  },
  emits: ['update:filters', 'apply-filters'],
  data() {
    return {
      activeFilters: [] as FilterConfig[],
      showFilterDropdown: false,
      filterSearchQuery: '',
      operators: {
        text: [
          { label: 'Contains', value: 'contains' },
          { label: 'Equals', value: 'equals' },
          { label: 'Starts with', value: 'startsWith' },
          { label: 'Ends with', value: 'endsWith' },
          { label: 'Does not contain', value: 'notContains' },
        ],
        number: [
          { label: 'Equals', value: 'equals' },
          { label: 'Greater than', value: 'gt' },
          { label: 'Less than', value: 'lt' },
          { label: 'Greater or equal', value: 'gte' },
          { label: 'Less or equal', value: 'lte' },
          { label: 'Between', value: 'between' },
        ],
        date: [
          { label: 'Equals', value: 'equals' },
          { label: 'Before', value: 'before' },
          { label: 'After', value: 'after' },
          { label: 'Between', value: 'between' },
        ],
        select: [
          { label: 'Equals', value: 'equals' },
          { label: 'Not equals', value: 'notEquals' },
        ],
        boolean: [
          { label: 'Is', value: 'is' },
        ],
      } as Record<string, Operator[]>,
    };
  },
  computed: {
    hasActiveFilters(): boolean {
      return this.activeFilters.length > 0;
    },
    filteredColumnList(): TableColumn[] {
      const query = this.filterSearchQuery.toLowerCase();
      return this.columns.filter((col) =>
        col.label.toLowerCase().includes(query) ||
        col.key.toLowerCase().includes(query)
      );
    },
  },
  methods: {
    toggleFilterDropdown() {
      this.showFilterDropdown = !this.showFilterDropdown;
      if (!this.showFilterDropdown) {
        this.filterSearchQuery = '';
      }
    },
    addFilter(column: TableColumn) {
      const filterType = this.getColumnType(column);
      const newFilter: FilterConfig = {
        column: column.key,
        operator: this.getDefaultOperator(filterType),
        value: filterType === 'number' && this.getOperatorsForType(filterType)[0]?.value === 'between'
          ? [null, null]
          : null,
        type: filterType,
      };
      this.activeFilters.push(newFilter);
      this.showFilterDropdown = false;
      this.filterSearchQuery = '';
      this.emitFilters();
    },
    removeFilter(index: number) {
      this.activeFilters.splice(index, 1);
      this.emitFilters();
    },
    clearAllFilters() {
      this.activeFilters = [];
      this.emitFilters();
    },
    getColumnLabel(columnKey: string): string {
      const column = this.columns.find((col) => col.key === columnKey);
      return column?.label || columnKey;
    },
    getColumnType(column: TableColumn): string {
      if (column.type) {
        return column.type;
      }
      // Infer type from column data
      if (this.rows.length > 0) {
        const firstValue = this.rows[0][column.key];
        if (typeof firstValue === 'number') return 'number';
        if (firstValue instanceof Date) return 'date';
        if (typeof firstValue === 'boolean') return 'boolean';
        // Check if it's a select type (limited unique values)
        const uniqueValues = new Set(
          this.rows.map((row) => row[column.key]).filter((v) => v !== null && v !== undefined)
        );
        if (uniqueValues.size < 15 && uniqueValues.size > 1) {
          return 'select';
        }
      }
      return 'text';
    },
    getDefaultOperator(type: string): string {
      const ops = this.operators[type] || this.operators.text;
      return ops[0]?.value || 'equals';
    },
    getOperatorsForType(type: string): Operator[] {
      return this.operators[type] || this.operators.text;
    },
    getSelectOptions(columnKey: string): any[] {
      const values = new Set<any>();
      this.rows.forEach((row) => {
        const value = row[columnKey];
        if (value !== null && value !== undefined) {
          values.add(value);
        }
      });
      return Array.from(values)
        .sort((a, b) => String(a).localeCompare(String(b)));
    },
    applyFilters(rows: any[] = this.rows) {
      return this.filterRows(rows);
    },
    filterRows(rows: any[]): any[] {
      if (!this.hasActiveFilters) {
        return rows;
      }

      return rows.filter((row) =>
        this.activeFilters.every((filter) =>
          this.matchesFilter(row, filter)
        )
      );
    },
    matchesFilter(row: any, filter: FilterConfig): boolean {
      let value = row[filter.column];

      // Handle boolean comparison
      if (filter.type === 'boolean') {
        value = Boolean(value);
      }

      // Skip empty values
      if (value === null || value === undefined) {
        return false;
      }

      switch (filter.operator) {
        case 'contains':
          return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
        case 'equals':
          return String(value) === String(filter.value);
        case 'startsWith':
          return String(value).toLowerCase().startsWith(String(filter.value).toLowerCase());
        case 'endsWith':
          return String(value).toLowerCase().endsWith(String(filter.value).toLowerCase());
        case 'notContains':
          return !String(value).toLowerCase().includes(String(filter.value).toLowerCase());
        case 'notEquals':
          return String(value) !== String(filter.value);
        case 'gt':
          return Number(value) > Number(filter.value);
        case 'lt':
          return Number(value) < Number(filter.value);
        case 'gte':
          return Number(value) >= Number(filter.value);
        case 'lte':
          return Number(value) <= Number(filter.value);
        case 'between':
          return (
            Number(value) >= Number(filter.value[0]) &&
            Number(value) <= Number(filter.value[1])
          );
        case 'before':
          return new Date(value) < new Date(filter.value);
        case 'after':
          return new Date(value) > new Date(filter.value);
        case 'is':
          return value === (filter.value === 'true' || filter.value === true);
        default:
          return true;
      }
    },
    emitFilters() {
      this.$emit('update:filters', this.activeFilters);
      const filteredRows = this.applyFilters();
      this.$emit('apply-filters', filteredRows);
    },
  },
});
</script>

<style scoped>
@import '../styles/variables.css';

.filter-container {
  background-color: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

/* Header */
.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}

.filter-title {
  margin: 0;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.filter-header-actions {
  display: flex;
  gap: var(--spacing-md);
}

.filter-clear-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-xs) var(--spacing-md);
  background-color: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-primary);
  cursor: pointer;
  font-size: var(--font-size-sm);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  font-weight: var(--font-weight-medium);
}

.filter-clear-btn:hover {
  background-color: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

/* Add Filter Section */
.filter-add-section {
  margin-bottom: var(--spacing-lg);
}

.filter-dropdown-wrapper {
  position: relative;
}

.filter-add-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  width: 100%;
  padding: var(--spacing-md) var(--spacing-lg);
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  transition: all var(--transition-fast);
  box-shadow: 0 2px 8px rgba(173, 81, 96, 0.2);
}

.filter-add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(173, 81, 96, 0.3);
}

.filter-add-btn:active {
  transform: translateY(0);
}

/* Filter Dropdown Menu */
.filter-dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background-color: white;
  border: 1px solid var(--color-border);
  border-top: none;
  border-radius: 0 0 var(--radius-md) var(--radius-md);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 20;
  margin-top: -1px;
  max-height: 400px;
  display: flex;
  flex-direction: column;
}

.filter-dropdown-header {
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}

.filter-dropdown-search {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  transition: border-color var(--transition-fast);
}

.filter-dropdown-search:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.filter-dropdown-body {
  overflow-y: auto;
  max-height: 300px;
}

.filter-no-results {
  padding: var(--spacing-lg);
  text-align: center;
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.filter-dropdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md) var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.filter-dropdown-item:last-child {
  border-bottom: none;
}

.filter-dropdown-item:hover {
  background-color: var(--color-bg-secondary);
}

.filter-item-content {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--spacing-md);
}

.filter-item-label {
  font-weight: var(--font-weight-medium);
  color: var(--color-text);
  font-size: var(--font-size-sm);
}

.filter-item-type {
  display: flex;
  gap: var(--spacing-sm);
}

.filter-item-icon {
  color: var(--color-primary);
  flex-shrink: 0;
}

/* Filter Type Badges */
.filter-type-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: var(--font-weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.type-text {
  background-color: #e3f2fd;
  color: #1976d2;
}

.type-number {
  background-color: #f3e5f5;
  color: #7b1fa2;
}

.type-date {
  background-color: #fff3e0;
  color: #e65100;
}

.type-select {
  background-color: #e8f5e9;
  color: #388e3c;
}

.type-boolean {
  background-color: #fce4ec;
  color: #c2185b;
}

/* Active Filters Section */
.active-filters-section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.filters-count {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.badge {
  display: inline-block;
  padding: 4px 12px;
  background-color: var(--color-primary);
  color: white;
  border-radius: var(--radius-md);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
}

.filter-item-card {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  background-color: var(--color-bg-secondary);
  transition: all var(--transition-fast);
}

.filter-item-card:hover {
  border-color: var(--color-primary);
  box-shadow: 0 2px 8px rgba(173, 81, 96, 0.1);
}

.filter-header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}

.filter-column-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.filter-column-label {
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  font-size: var(--font-size-sm);
}

.filter-remove-btn {
  flex: 0 0 auto;
  padding: var(--spacing-xs);
  background-color: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.filter-remove-btn:hover {
  background-color: #ffebee;
  border-color: #f44336;
  color: #f44336;
}

/* Filter Controls */
.filter-controls {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
  flex-wrap: wrap;
}

.filter-input {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  background-color: var(--color-bg);
  color: var(--color-text);
  transition: all var(--transition-fast);
}

.filter-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(173, 81, 96, 0.1);
}

.filter-operator {
  flex: 0 0 auto;
  min-width: 140px;
}

.filter-value-container {
  flex: 1;
  min-width: 150px;
  display: flex;
  gap: var(--spacing-sm);
  align-items: center;
}

.filter-value {
  flex: 1;
  min-width: 100px;
}

.filter-value-range {
  flex: 0 0 auto;
  width: 90px;
}

.filter-range-separator {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  white-space: nowrap;
  padding: 0 var(--spacing-xs);
}

/* Empty State */
.filter-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xl);
  text-align: center;
  color: var(--color-text-secondary);
}

.filter-empty-icon {
  margin-bottom: var(--spacing-md);
  color: var(--color-border);
}

.filter-empty-text {
  margin: 0;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  color: var(--color-text);
  margin-bottom: var(--spacing-sm);
}

.filter-empty-hint {
  margin: 0;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

/* Animations */
.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: all var(--transition-fast);
}

.dropdown-fade-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Utilities */
.mr-1 {
  margin-right: var(--spacing-sm);
}

.mr-2 {
  margin-right: var(--spacing-md);
}

.ml-auto {
  margin-left: auto;
}

/* Responsive */
@media (max-width: 768px) {
  .filter-container {
    padding: var(--spacing-md);
  }

  .filter-controls {
    flex-direction: column;
  }

  .filter-operator,
  .filter-value-container {
    width: 100%;
  }

  .filter-operator {
    min-width: auto;
  }

  .filter-dropdown-body {
    max-height: 200px;
  }
}
</style>
