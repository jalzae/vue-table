<template>
  <div class="enhanced-table-example">
    <!-- Header Section -->
    <div class="header-section">
      <div>
        <h1>Enhanced Table with Advanced Filtering</h1>
        <p class="subtitle">
          With type auto-detection, type badges, dynamic operators, and visual improvements
        </p>
      </div>
      <div class="stats">
        <div class="stat">
          <span class="stat-label">Total Employees:</span>
          <span class="stat-value">{{ employees.length }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Filtered:</span>
          <span class="stat-value">{{ filteredEmployees.length }}</span>
        </div>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="filter-container">
      <div class="filter-header">
        <h3>Advanced Filters with Type Detection</h3>
        <button
          v-if="activeFilters.length > 0"
          @click="clearAllFilters"
          class="clear-btn"
        >
          Clear All Filters
        </button>
      </div>

      <!-- Filter Dropdown -->
      <div class="filter-dropdown-section">
        <button @click="toggleFilterDropdown" class="add-filter-btn">
          ➕ Add Filter
          <span class="chevron" :class="{ open: showFilterDropdown }">▼</span>
        </button>

        <!-- Dropdown Menu with Type Badges -->
        <div v-if="showFilterDropdown" class="filter-dropdown-menu">
          <div class="dropdown-search">
            <input
              v-model="filterSearchQuery"
              type="text"
              placeholder="Search columns..."
              class="search-input"
            />
          </div>

          <div class="dropdown-items">
            <div
              v-if="filteredColumns.length === 0"
              class="no-results"
            >
              No columns found
            </div>

            <div
              v-for="column in filteredColumns"
              :key="column.key"
              @click="addFilter(column)"
              class="dropdown-item"
            >
              <div class="item-info">
                <span class="item-label">{{ column.label }}</span>
                <span
                  class="type-badge"
                  :class="`type-${detectColumnType(column)}`"
                >
                  {{ detectColumnType(column) }}
                </span>
              </div>
              <span class="plus-icon">+</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Active Filters Display -->
      <div v-if="activeFilters.length > 0" class="active-filters">
        <div class="filters-label">
          Active Filters: <span class="count">{{ activeFilters.length }}</span>
        </div>

        <div class="filters-list">
          <div
            v-for="(filter, idx) in activeFilters"
            :key="idx"
            class="filter-card"
          >
            <!-- Filter Header -->
            <div class="filter-card-header">
              <div class="filter-info">
                <span class="column-name">{{ getColumnLabel(filter.column) }}</span>
                <span class="type-badge" :class="`type-${filter.type}`">
                  {{ filter.type }}
                </span>
              </div>
              <button @click="removeFilter(idx)" class="remove-btn" title="Remove filter">
                ✕
              </button>
            </div>

            <!-- Filter Controls -->
            <div class="filter-controls">
              <!-- Operator Dropdown (Dynamic based on type) -->
              <select
                v-model="filter.operator"
                class="operator-select"
                @change="applyFilters"
              >
                <option
                  v-for="op in getOperatorsForType(filter.type)"
                  :key="op.value"
                  :value="op.value"
                >
                  {{ op.label }}
                </option>
              </select>

              <!-- Value Input (Dynamic based on type) -->
              <!-- Text Input -->
              <input
                v-if="filter.type === 'text'"
                v-model="filter.value"
                type="text"
                class="value-input"
                :placeholder="`Enter ${getColumnLabel(filter.column)}`"
                @input="applyFilters"
              />

              <!-- Number Input -->
              <input
                v-else-if="filter.type === 'number'"
                v-model.number="filter.value"
                type="number"
                class="value-input"
                placeholder="Enter number"
                @input="applyFilters"
              />

              <!-- Date Input -->
              <input
                v-else-if="filter.type === 'date'"
                v-model="filter.value"
                type="date"
                class="value-input"
                @change="applyFilters"
              />

              <!-- Select Dropdown -->
              <select
                v-else-if="filter.type === 'select'"
                v-model="filter.value"
                class="value-input"
                @change="applyFilters"
              >
                <option value="">Select value...</option>
                <option
                  v-for="val in getSelectOptions(filter.column)"
                  :key="val"
                  :value="val"
                >
                  {{ val }}
                </option>
              </select>

              <!-- Boolean Selector -->
              <select
                v-else-if="filter.type === 'boolean'"
                v-model="filter.value"
                class="value-input"
                @change="applyFilters"
              >
                <option value="">Select value...</option>
                <option value="true">Yes / True</option>
                <option value="false">No / False</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-filters">
        <p>No filters applied. Click "Add Filter" to get started.</p>
      </div>
    </div>

    <!-- Table Section -->
    <div class="table-section">
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th v-for="col in columns" :key="col.key" class="table-header">
                <div class="header-content">
                  <span>{{ col.label }}</span>
                  <span class="type-indicator" :class="`type-${detectColumnType(col)}`">
                    {{ detectColumnType(col) }}
                  </span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredEmployees.length === 0" class="empty-row">
              <td :colspan="columns.length" class="empty-cell">
                <p>No employees match the applied filters.</p>
              </td>
            </tr>
            <tr v-for="(employee, idx) in filteredEmployees" :key="idx" class="table-row">
              <td v-for="col in columns" :key="col.key" class="table-cell">
                <span v-if="col.type === 'boolean'">
                  {{ employee[col.key] ? '✓ Yes' : '✗ No' }}
                </span>
                <span v-else-if="col.type === 'date'">
                  {{ formatDate(employee[col.key]) }}
                </span>
                <span v-else-if="col.type === 'number'">
                  {{ formatNumber(employee[col.key]) }}
                </span>
                <span v-else>
                  {{ employee[col.key] }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Filter Info Section -->
    <div class="info-section">
      <h3>🎯 Features Demonstrated</h3>
      <div class="features-grid">
        <div class="feature-item">
          <h4>✅ Auto-Type Detection</h4>
          <p>Column types automatically detected from data</p>
          <ul>
            <li>Text: String values</li>
            <li>Number: Numeric values</li>
            <li>Date: Date objects</li>
            <li>Boolean: true/false values</li>
            <li>Select: Limited unique values</li>
          </ul>
        </div>

        <div class="feature-item">
          <h4>✨ Type Badges</h4>
          <p>Visual indicators for each column type</p>
          <p class="small">Helps users understand what kind of filter to expect</p>
        </div>

        <div class="feature-item">
          <h4>🔄 Dynamic Operators</h4>
          <p>Operators change based on filter type</p>
          <ul class="small-list">
            <li><strong>Text:</strong> contains, equals, starts with, ends with</li>
            <li><strong>Number:</strong> =, &gt;, &lt;, ≥, ≤</li>
            <li><strong>Date:</strong> equals, before, after</li>
            <li><strong>Select:</strong> equals, not equals</li>
          </ul>
        </div>

        <div class="feature-item">
          <h4>🎨 Enhanced UI</h4>
          <p>Better styling and visual feedback</p>
          <ul class="small-list">
            <li>Colored type badges</li>
            <li>Smooth animations</li>
            <li>Clear visual hierarchy</li>
            <li>Responsive design</li>
          </ul>
        </div>

        <div class="feature-item">
          <h4>📊 Smart Filters</h4>
          <p>Filters adapt to column data types</p>
          <ul class="small-list">
            <li>Date pickers for dates</li>
            <li>Number inputs for numbers</li>
            <li>Dropdowns for limited values</li>
            <li>Text inputs for text</li>
          </ul>
        </div>

        <div class="feature-item">
          <h4>🔍 Filter Search</h4>
          <p>Search filters by column name</p>
          <p class="small">Type in the dropdown search to find columns quickly</p>
        </div>
      </div>

      <h3 style="margin-top: 2rem;">📝 Try These Examples</h3>
      <div class="examples">
        <div class="example">
          <strong>Example 1: Find Young Employees</strong>
          <ol>
            <li>Click "Add Filter"</li>
            <li>Select "Age" (number type)</li>
            <li>Choose operator "Less than"</li>
            <li>Enter "30"</li>
          </ol>
        </div>

        <div class="example">
          <strong>Example 2: Active Employees Only</strong>
          <ol>
            <li>Click "Add Filter"</li>
            <li>Select "Active" (boolean type)</li>
            <li>Operator is auto-set to "Is"</li>
            <li>Select "Yes / True"</li>
          </ol>
        </div>

        <div class="example">
          <strong>Example 3: Recent Hires</strong>
          <ol>
            <li>Click "Add Filter"</li>
            <li>Select "Join Date" (date type)</li>
            <li>Choose operator "After"</li>
            <li>Select "2021-01-01"</li>
          </ol>
        </div>

        <div class="example">
          <strong>Example 4: Search by Department</strong>
          <ol>
            <li>Click "Add Filter"</li>
            <li>Select "Department" (select type)</li>
            <li>Choose operator "Equals"</li>
            <li>Select from available departments</li>
          </ol>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

interface TableColumn {
  key: string;
  label: string;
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
  name: 'EnhancedTableWithFiltersExample',
  data() {
    return {
      columns: [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'email', label: 'Email', type: 'text' },
        { key: 'age', label: 'Age', type: 'number' },
        { key: 'department', label: 'Department', type: 'select' },
        { key: 'salary', label: 'Salary', type: 'number' },
        { key: 'joinDate', label: 'Join Date', type: 'date' },
        { key: 'active', label: 'Active', type: 'boolean' },
      ] as TableColumn[],

      employees: [
        {
          id: 1,
          name: 'John Doe',
          email: 'john@example.com',
          age: 28,
          department: 'Engineering',
          salary: 75000,
          joinDate: '2020-01-15',
          active: true,
        },
        {
          id: 2,
          name: 'Jane Smith',
          email: 'jane@example.com',
          age: 32,
          department: 'Marketing',
          salary: 65000,
          joinDate: '2019-03-20',
          active: true,
        },
        {
          id: 3,
          name: 'Bob Johnson',
          email: 'bob@example.com',
          age: 45,
          department: 'Sales',
          salary: 70000,
          joinDate: '2018-06-10',
          active: false,
        },
        {
          id: 4,
          name: 'Alice Williams',
          email: 'alice@example.com',
          age: 29,
          department: 'Engineering',
          salary: 80000,
          joinDate: '2021-02-01',
          active: true,
        },
        {
          id: 5,
          name: 'Charlie Brown',
          email: 'charlie@example.com',
          age: 35,
          department: 'Engineering',
          salary: 85000,
          joinDate: '2019-11-15',
          active: true,
        },
        {
          id: 6,
          name: 'Emma Davis',
          email: 'emma@example.com',
          age: 26,
          department: 'HR',
          salary: 60000,
          joinDate: '2022-01-10',
          active: true,
        },
      ],

      filteredEmployees: [],
      activeFilters: [] as FilterConfig[],
      showFilterDropdown: false,
      filterSearchQuery: '',

      // Type definitions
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
          { label: 'Greater than (>)', value: 'gt' },
          { label: 'Less than (<)', value: 'lt' },
          { label: 'Greater or equal (≥)', value: 'gte' },
          { label: 'Less or equal (≤)', value: 'lte' },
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
    filteredColumns(): TableColumn[] {
      const query = this.filterSearchQuery.toLowerCase();
      return this.columns.filter(
        (col) =>
          col.label.toLowerCase().includes(query) ||
          col.key.toLowerCase().includes(query)
      );
    },
  },

  mounted() {
    this.filteredEmployees = [...this.employees];
  },

  methods: {
    // ============================================
    // TYPE DETECTION (New Feature #1)
    // ============================================
    detectColumnType(column: TableColumn): string {
      // If type is explicitly set, use it
      if (column.type) {
        return column.type;
      }

      // Infer type from sample data
      if (this.employees.length > 0) {
        const sampleValue = this.employees[0][column.key];

        // Check for number type
        if (typeof sampleValue === 'number') {
          return 'number';
        }

        // Check for boolean type
        if (typeof sampleValue === 'boolean') {
          return 'boolean';
        }

        // Check for date type
        if (sampleValue instanceof Date || /^\d{4}-\d{2}-\d{2}/.test(String(sampleValue))) {
          return 'date';
        }

        // Check for select type (limited unique values)
        const uniqueValues = new Set(
          this.employees
            .map((emp) => emp[column.key])
            .filter((val) => val !== null && val !== undefined)
        );

        if (uniqueValues.size < 15 && uniqueValues.size > 1) {
          return 'select';
        }
      }

      return 'text';
    },

    // ============================================
    // OPERATOR SELECTION (New Feature #3)
    // ============================================
    getOperatorsForType(type: string): Operator[] {
      return this.operators[type] || this.operators.text;
    },

    getDefaultOperator(type: string): string {
      const ops = this.getOperatorsForType(type);
      return ops[0]?.value || 'equals';
    },

    // ============================================
    // FILTER MANAGEMENT
    // ============================================
    toggleFilterDropdown() {
      this.showFilterDropdown = !this.showFilterDropdown;
      if (!this.showFilterDropdown) {
        this.filterSearchQuery = '';
      }
    },

    addFilter(column: TableColumn) {
      const type = this.detectColumnType(column);
      const newFilter: FilterConfig = {
        column: column.key,
        operator: this.getDefaultOperator(type),
        value: null,
        type,
      };

      this.activeFilters.push(newFilter);
      this.showFilterDropdown = false;
      this.filterSearchQuery = '';
      this.applyFilters();
    },

    removeFilter(index: number) {
      this.activeFilters.splice(index, 1);
      this.applyFilters();
    },

    clearAllFilters() {
      this.activeFilters = [];
      this.applyFilters();
    },

    // ============================================
    // FILTERING LOGIC
    // ============================================
    applyFilters() {
      if (this.activeFilters.length === 0) {
        this.filteredEmployees = [...this.employees];
        return;
      }

      this.filteredEmployees = this.employees.filter((employee) =>
        this.activeFilters.every((filter) =>
          this.matchesFilter(employee, filter)
        )
      );
    },

    matchesFilter(employee: any, filter: FilterConfig): boolean {
      let value = employee[filter.column];

      // Handle empty values
      if (value === null || value === undefined) {
        return false;
      }

      switch (filter.operator) {
        // Text operators
        case 'contains':
          return String(value)
            .toLowerCase()
            .includes(String(filter.value).toLowerCase());

        case 'equals':
          return String(value) === String(filter.value);

        case 'startsWith':
          return String(value)
            .toLowerCase()
            .startsWith(String(filter.value).toLowerCase());

        case 'endsWith':
          return String(value)
            .toLowerCase()
            .endsWith(String(filter.value).toLowerCase());

        case 'notContains':
          return !String(value)
            .toLowerCase()
            .includes(String(filter.value).toLowerCase());

        case 'notEquals':
          return String(value) !== String(filter.value);

        // Number operators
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

        // Date operators
        case 'before':
          return new Date(value) < new Date(filter.value);

        case 'after':
          return new Date(value) > new Date(filter.value);

        // Boolean operator
        case 'is':
          return Boolean(value) === (filter.value === 'true' || filter.value === true);

        default:
          return true;
      }
    },

    // ============================================
    // UTILITY METHODS
    // ============================================
    getColumnLabel(columnKey: string): string {
      const column = this.columns.find((col) => col.key === columnKey);
      return column?.label || columnKey;
    },

    getSelectOptions(columnKey: string): any[] {
      const values = new Set<any>();

      this.employees.forEach((emp) => {
        const value = emp[columnKey];
        if (value !== null && value !== undefined) {
          values.add(value);
        }
      });

      return Array.from(values).sort((a, b) =>
        String(a).localeCompare(String(b))
      );
    },

    formatDate(dateString: string): string {
      if (!dateString) return '-';
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    },

    formatNumber(num: number): string {
      if (num === null || num === undefined) return '-';
      return new Intl.NumberFormat('en-US').format(num);
    },
  },
});
</script>

<style scoped>
* {
  box-sizing: border-box;
}

/* ============================================
   LAYOUT & STRUCTURE
   ============================================ */

.enhanced-table-example {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #f8f9fa;
  border-radius: 12px;
}

/* ============================================
   HEADER SECTION
   ============================================ */

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

h1 {
  margin: 0 0 0.5rem 0;
  font-size: 2rem;
  font-weight: 700;
  color: #1a1a1a;
}

.subtitle {
  margin: 0;
  font-size: 1rem;
  color: #666;
  font-weight: 400;
}

.stats {
  display: flex;
  gap: 2rem;
  align-items: center;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: center;
}

.stat-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #ad5160;
}

/* ============================================
   FILTER CONTAINER
   ============================================ */

.filter-container {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f0f0f0;
}

.filter-header h3 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 600;
  color: #1a1a1a;
}

.clear-btn {
  padding: 0.5rem 1rem;
  background: none;
  border: 2px solid #ad5160;
  color: #ad5160;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s ease;
}

.clear-btn:hover {
  background: #ad5160;
  color: white;
}

/* ============================================
   FILTER DROPDOWN
   ============================================ */

.filter-dropdown-section {
  position: relative;
  margin-bottom: 1.5rem;
}

.add-filter-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #ad5160 0%, #8b3f4b 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(173, 81, 96, 0.3);
  transition: all 0.3s ease;
}

.add-filter-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(173, 81, 96, 0.4);
}

.chevron {
  display: inline-block;
  transition: transform 0.3s ease;
  font-size: 0.8rem;
}

.chevron.open {
  transform: rotate(180deg);
}

/* Dropdown Menu */
.filter-dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 2px solid #f0f0f0;
  border-radius: 8px;
  margin-top: 0.5rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  z-index: 100;
  max-height: 400px;
  display: flex;
  flex-direction: column;
  min-width: 300px;
}

.dropdown-search {
  padding: 1rem;
  border-bottom: 1px solid #f0f0f0;
}

.search-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.9rem;
  transition: border-color 0.2s ease;
}

.search-input:focus {
  outline: none;
  border-color: #ad5160;
}

.dropdown-items {
  overflow-y: auto;
  max-height: 300px;
  flex: 1;
}

.no-results {
  padding: 2rem 1rem;
  text-align: center;
  color: #999;
  font-size: 0.9rem;
}

.dropdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.dropdown-item:hover {
  background-color: #f8f9fa;
}

.item-info {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex: 1;
}

.item-label {
  font-weight: 500;
  color: #1a1a1a;
}

.plus-icon {
  color: #ad5160;
  font-size: 1.2rem;
  font-weight: bold;
}

/* ============================================
   TYPE BADGES (New Feature #2)
   ============================================ */

.type-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  white-space: nowrap;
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

/* ============================================
   ACTIVE FILTERS
   ============================================ */

.active-filters {
  margin-top: 2rem;
}

.filters-label {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 1rem;
}

.count {
  display: inline-block;
  min-width: 24px;
  padding: 2px 8px;
  background: #ad5160;
  color: white;
  border-radius: 12px;
  text-align: center;
  font-weight: 700;
  font-size: 0.85rem;
}

.filters-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.filter-card {
  border: 2px solid #f0f0f0;
  border-radius: 8px;
  padding: 1rem;
  background: #fafbfc;
  transition: all 0.2s ease;
}

.filter-card:hover {
  border-color: #ad5160;
  box-shadow: 0 2px 8px rgba(173, 81, 96, 0.1);
}

.filter-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e0e0e0;
}

.filter-info {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.column-name {
  font-weight: 600;
  color: #1a1a1a;
  font-size: 1rem;
}

.remove-btn {
  padding: 0.25rem 0.5rem;
  background: none;
  border: 1px solid #e0e0e0;
  color: #999;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1.2rem;
  transition: all 0.2s ease;
}

.remove-btn:hover {
  background: #ffebee;
  border-color: #f44336;
  color: #f44336;
}

.filter-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.operator-select,
.value-input {
  padding: 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.9rem;
  transition: border-color 0.2s ease;
}

.operator-select {
  min-width: 150px;
  font-weight: 500;
}

.value-input {
  flex: 1;
  min-width: 150px;
}

.operator-select:focus,
.value-input:focus {
  outline: none;
  border-color: #ad5160;
}

.empty-filters {
  text-align: center;
  padding: 2rem;
  color: #999;
  font-size: 0.95rem;
}

/* ============================================
   TABLE SECTION
   ============================================ */

.table-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.table-header {
  background: linear-gradient(135deg, #ad5160 0%, #8b3f4b 100%);
  color: white;
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  border-bottom: 2px solid #7a3440;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.type-indicator {
  font-size: 0.75rem;
  padding: 2px 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  font-weight: 700;
  text-transform: uppercase;
}

.table-row {
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.table-row:hover {
  background-color: #f8f9fa;
}

.table-cell {
  padding: 1rem;
  font-size: 0.95rem;
  color: #333;
}

.empty-row {
  background: white;
}

.empty-cell {
  padding: 3rem !important;
  text-align: center;
  color: #999;
}

/* ============================================
   INFO SECTION
   ============================================ */

.info-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.info-section h3 {
  margin: 0 0 1.5rem 0;
  font-size: 1.3rem;
  font-weight: 700;
  color: #1a1a1a;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.feature-item {
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #ad5160;
}

.feature-item h4 {
  margin: 0 0 0.5rem 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: #1a1a1a;
}

.feature-item p {
  margin: 0.5rem 0;
  color: #666;
  font-size: 0.95rem;
}

.feature-item ul {
  margin: 0.75rem 0 0 1.5rem;
  padding: 0;
  list-style: disc;
}

.feature-item li {
  margin: 0.25rem 0;
  font-size: 0.9rem;
  color: #555;
}

.small {
  font-size: 0.85rem;
  color: #999;
}

.small-list {
  font-size: 0.85rem;
}

.examples {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.example {
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8f9fa 0%, #f0f0f0 100%);
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.example strong {
  display: block;
  margin-bottom: 1rem;
  color: #ad5160;
  font-size: 0.95rem;
}

.example ol {
  margin: 0;
  padding-left: 1.5rem;
}

.example li {
  margin: 0.5rem 0;
  font-size: 0.9rem;
  color: #555;
}

/* ============================================
   RESPONSIVE
   ============================================ */

@media (max-width: 768px) {
  .enhanced-table-example {
    padding: 1rem;
  }

  .header-section {
    flex-direction: column;
    gap: 1.5rem;
  }

  h1 {
    font-size: 1.5rem;
  }

  .stats {
    width: 100%;
    justify-content: space-around;
  }

  .filter-dropdown-menu {
    min-width: unset;
  }

  .filter-controls {
    flex-direction: column;
  }

  .operator-select,
  .value-input {
    width: 100%;
  }

  .features-grid {
    grid-template-columns: 1fr;
  }

  .examples {
    grid-template-columns: 1fr;
  }
}
</style>
