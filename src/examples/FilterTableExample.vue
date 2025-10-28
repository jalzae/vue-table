<template>
  <div class="example-container">
    <!-- Header -->
    <div class="header-section">
      <div>
        <h1>Employee Database</h1>
        <p class="subtitle">Advanced filtering with dropdown selection, search, and sorting</p>
      </div>
      <div class="stats">
        <div class="stat">
          <span class="stat-label">Total Records:</span>
          <span class="stat-value">{{ originalRows.length }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Filtered:</span>
          <span class="stat-value">{{ filteredRows.length }}</span>
        </div>
      </div>
    </div>

    <!-- Filter Component with Dropdown -->
    <div class="filter-section">
      <h2>Step 1: Select Filters from Dropdown</h2>
      <p class="hint">Click "Add Filter" to see a searchable list of columns. Select any column to add a filter.</p>
      <Filter
        ref="filterRef"
        :columns="columns"
        :rows="originalRows"
        @update:filters="handleFilterUpdate"
        @apply-filters="handleApplyFilters"
      />
    </div>

    <!-- Active Filters Info -->
    <div v-if="activeFilters.length > 0" class="active-filters-info">
      <h3>Active Filters ({{ activeFilters.length }})</h3>
      <div class="filter-list">
        <div v-for="(filter, idx) in activeFilters" :key="idx" class="filter-badge">
          <strong>{{ getColumnLabel(filter.column) }}</strong>
          <span class="operator">{{ getOperatorLabel(filter.operator) }}</span>
          <span class="value">{{ formatFilterValue(filter.value) }}</span>
        </div>
      </div>
    </div>

    <!-- Search Info -->
    <div v-if="searchQuery" class="search-info">
      <h3>Search Query: "{{ searchQuery }}"</h3>
    </div>

    <!-- Table Component -->
    <div class="table-section">
      <h2>Step 2: View Filtered Results</h2>
      <p class="hint">Table shows filtered data. Use search box and sort headers for additional filtering.</p>
      <JalzTable
        :columns="columns"
        :rows="paginatedRows"
        :title="'Employee Records'"
        :show-header="true"
        :show-search="true"
        :show-filter="false"
        :show-pagination="true"
        :total="filteredRows.length"
        :current-page="currentPage"
        :per-page="perPage"
        :actions="tableActions"
        :hoverable="true"
        :striped="true"
        @search="handleSearch"
        @sort="handleSort"
        @page-change="handlePageChange"
        @per-page-change="handlePerPageChange"
      />
    </div>

    <!-- Info Section -->
    <div class="info-section">
      <h3>How to Use:</h3>
      <ol>
        <li><strong>Add Filters:</strong> Click "Add Filter" button and select a column from the dropdown</li>
        <li><strong>Configure Filter:</strong> Choose operator and enter value (format changes by type)</li>
        <li><strong>Multiple Filters:</strong> Add multiple filters - rows must match ALL conditions (AND logic)</li>
        <li><strong>Search:</strong> Use the search box to further filter results</li>
        <li><strong>Sort:</strong> Click column headers to sort results</li>
        <li><strong>Clear:</strong> Click "Clear All" in the filter to reset all filters</li>
      </ol>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import JalzTable from '../components/Table.vue';
import Filter from '../components/Filter.vue';

interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  type?: string;
}

interface TableRow {
  id: number | string;
  [key: string]: any;
}

export default defineComponent({
  name: 'FilterTableExample',
  components: {
    JalzTable,
    Filter,
  },
  data() {
    return {
      columns: [
        { key: 'id', label: 'ID', sortable: true, type: 'number' },
        { key: 'name', label: 'Name', sortable: true, type: 'text' },
        { key: 'email', label: 'Email', sortable: true, type: 'text' },
        { key: 'age', label: 'Age', sortable: true, type: 'number' },
        { key: 'department', label: 'Department', sortable: true, type: 'text' },
        { key: 'salary', label: 'Salary', sortable: true, type: 'number' },
        { key: 'joinDate', label: 'Join Date', sortable: true, type: 'date' },
        { key: 'active', label: 'Active', sortable: true, type: 'boolean' },
      ] as TableColumn[],
      originalRows: [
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
      ] as TableRow[],
      filteredRows: [] as TableRow[],
      currentPage: 1,
      perPage: 10,
      activeFilters: [] as any[],
      searchQuery: '',
      sortBy: '',
      sortOrder: 'asc' as 'asc' | 'desc',
      tableActions: [
        { id: 'edit', label: 'Edit', icon: 'pencil', event: 'edit' },
        { id: 'delete', label: 'Delete', icon: 'trash', event: 'delete' },
      ],
    };
  },
  computed: {
    paginatedRows(): TableRow[] {
      const start = (this.currentPage - 1) * this.perPage;
      const end = start + this.perPage;
      return this.filteredRows.slice(start, end);
    },
  },
  watch: {
    filteredRows() {
      this.currentPage = 1;
    },
  },
  mounted() {
    this.filteredRows = [...this.originalRows];
  },
  methods: {
    // Filter Events
    handleFilterUpdate(filters: any[]) {
      this.activeFilters = filters;
      console.log('Filters updated:', filters);
    },
    handleApplyFilters(filteredRows: any[]) {
      this.filteredRows = filteredRows;
      this.currentPage = 1;
      console.log('Filters applied, result count:', filteredRows.length);
    },

    // Search Event
    handleSearch(query: string) {
      this.searchQuery = query.toLowerCase();
      this.applySearch();
    },

    // Sort Event
    handleSort(sortData: { field: string; order: string }) {
      this.sortBy = sortData.field;
      this.sortOrder = sortData.order as 'asc' | 'desc';
      this.applySorting();
    },

    // Pagination Events
    handlePageChange(page: number) {
      this.currentPage = page;
    },
    handlePerPageChange(perPage: number) {
      this.perPage = perPage;
      this.currentPage = 1;
    },

    // Helper Methods
    applySearch() {
      if (!this.searchQuery) {
        this.filteredRows = [...this.originalRows];
      } else {
        this.filteredRows = this.originalRows.filter((row) =>
          Object.values(row).some((val) =>
            String(val).toLowerCase().includes(this.searchQuery)
          )
        );
      }
      this.currentPage = 1;
    },

    applySorting() {
      if (this.sortBy) {
        this.filteredRows.sort((a, b) => {
          const aVal = a[this.sortBy];
          const bVal = b[this.sortBy];

          if (aVal < bVal) return this.sortOrder === 'asc' ? -1 : 1;
          if (aVal > bVal) return this.sortOrder === 'asc' ? 1 : -1;
          return 0;
        });
      }
    },

    getColumnLabel(columnKey: string): string {
      const column = this.columns.find((col) => col.key === columnKey);
      return column?.label || columnKey;
    },

    getOperatorLabel(operator: string): string {
      const operatorLabels: Record<string, string> = {
        contains: 'contains',
        equals: '=',
        startsWith: 'starts with',
        endsWith: 'ends with',
        notContains: 'does not contain',
        notEquals: '≠',
        gt: '>',
        lt: '<',
        gte: '≥',
        lte: '≤',
        between: 'between',
        before: 'before',
        after: 'after',
        is: 'is',
      };
      return operatorLabels[operator] || operator;
    },

    formatFilterValue(value: any): string {
      if (value === null || value === undefined) {
        return 'empty';
      }
      if (Array.isArray(value)) {
        return value.join(' - ');
      }
      if (typeof value === 'object') {
        return JSON.stringify(value);
      }
      return String(value);
    },

    applyAllFilters() {
      let result = [...this.originalRows];

      // Apply search
      if (this.searchQuery) {
        result = result.filter((row) =>
          Object.values(row).some((val) =>
            String(val).toLowerCase().includes(this.searchQuery)
          )
        );
      }

      // Apply sorting
      if (this.sortBy) {
        result.sort((a, b) => {
          const aVal = a[this.sortBy];
          const bVal = b[this.sortBy];

          if (aVal < bVal) return this.sortOrder === 'asc' ? -1 : 1;
          if (aVal > bVal) return this.sortOrder === 'asc' ? 1 : -1;
          return 0;
        });
      }

      this.filteredRows = result;
    },
  },
});
</script>

<style scoped>
.example-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #f5f5f5;
  border-radius: 8px;
}

/* Header Section */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

h1 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 2rem;
}

.subtitle {
  margin: 0;
  color: #666;
  font-size: 0.95rem;
}

.stats {
  display: flex;
  gap: 2rem;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.stat-label {
  color: #999;
  font-size: 0.85rem;
  font-weight: 500;
  text-transform: uppercase;
}

.stat-value {
  color: #ad5160;
  font-size: 1.8rem;
  font-weight: bold;
}

/* Filter Section */
.filter-section {
  margin-bottom: 2rem;
}

.filter-section h2 {
  color: #333;
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
}

.hint {
  color: #999;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  font-style: italic;
}

/* Active Filters Info */
.active-filters-info {
  background-color: #e3f2fd;
  border-left: 4px solid #1976d2;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
}

.active-filters-info h3 {
  margin: 0 0 1rem 0;
  color: #1976d2;
  font-size: 1rem;
}

.filter-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.filter-badge {
  background-color: #1976d2;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-badge strong {
  font-weight: 600;
}

.filter-badge .operator {
  opacity: 0.8;
  font-weight: 500;
}

.filter-badge .value {
  background-color: rgba(255, 255, 255, 0.2);
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
}

/* Search Info */
.search-info {
  background-color: #f3e5f5;
  border-left: 4px solid #7b1fa2;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
}

.search-info h3 {
  margin: 0;
  color: #7b1fa2;
  font-size: 1rem;
}

/* Table Section */
.table-section {
  margin-bottom: 2rem;
}

.table-section h2 {
  color: #333;
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
}

/* Info Section */
.info-section {
  background-color: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-top: 2rem;
}

.info-section h3 {
  margin-top: 0;
  color: #333;
  font-size: 1.1rem;
}

.info-section ol {
  margin: 1rem 0;
  padding-left: 1.5rem;
}

.info-section li {
  margin-bottom: 0.8rem;
  color: #555;
  line-height: 1.6;
}

.info-section li strong {
  color: #ad5160;
  font-weight: 600;
}

/* Responsive */
@media (max-width: 768px) {
  .header-section {
    flex-direction: column;
    gap: 1rem;
  }

  .stats {
    width: 100%;
    justify-content: space-around;
  }

  .filter-badge {
    flex: 1;
    min-width: 150px;
  }
}
</style>
