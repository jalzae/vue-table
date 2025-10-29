<template>
  <div class="example-container">
    <!-- Header -->
    <div class="header-section">
      <div>
        <h1>Dynamic Filters Example</h1>
        <p class="subtitle">Configurable filters passed as props - customize for your use case</p>
      </div>
      <div class="stats">
        <div class="stat">
          <span class="stat-label">Total Records:</span>
          <span class="stat-value">{{ rows.length }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Available Filters:</span>
          <span class="stat-value">{{ availableFilters.length }}</span>
        </div>
      </div>
    </div>

    <!-- Filter Configuration Info -->
    <div class="config-section">
      <h2>Filter Configuration</h2>
      <p class="hint">The table below uses dynamic filters passed as props. This approach allows you to:</p>
      <ul>
        <li>Define different filter sets for different tables</li>
        <li>Control which filter types are available</li>
        <li>Customize filter labels and icons</li>
        <li>Switch filter configurations dynamically at runtime</li>
      </ul>

      <div class="filter-config-display">
        <h3>Current Filter Configuration:</h3>
        <div class="filter-list">
          <div v-for="filter in availableFilters" :key="filter.id" class="filter-config-item">
            <span class="filter-id">{{ filter.id }}</span>
            <span class="filter-label">{{ filter.label }}</span>
          </div>
        </div>
      </div>

      <div class="preset-buttons">
        <h3>Try Different Filter Presets:</h3>
        <button @click="setBasicFilters" class="preset-btn" :class="{ active: isBasicFilters }">
          Basic Filters
        </button>
        <button @click="setAdvancedFilters" class="preset-btn" :class="{ active: isAdvancedFilters }">
          Advanced Filters
        </button>
        <button @click="setCustomFilters" class="preset-btn" :class="{ active: isCustomFilters }">
          Custom Selection
        </button>
      </div>
    </div>

    <!-- Table Component with Dynamic Filters -->
    <div class="table-section">
      <h2>Table with Dynamic Filters</h2>
      <p class="hint">Click the "Filter" button to see the currently available filter types</p>
      <JalzTable
        :columns="columns"
        :rows="rows"
        :title="'Products Table'"
        :show-header="true"
        :show-search="true"
        :show-filter="true"
        :show-pagination="true"
        :total="rows.length"
        :current-page="currentPage"
        :per-page="perPage"
        :actions="tableActions"
        :available-filters="availableFilters"
        :hoverable="true"
        :striped="true"
        @search="handleSearch"
        @filter="handleFilter"
        @sort="handleSort"
        @page-change="handlePageChange"
        @per-page-change="handlePerPageChange"
      />
    </div>

    <!-- Code Example Section -->
    <div class="code-section">
      <h2>How to Use Dynamic Filters</h2>
      <p>Pass the <code>availableFilters</code> prop to customize which filters are available:</p>

      <div class="code-block">
        <pre><code>&lt;template&gt;
  &lt;JalzTable
    :columns="columns"
    :rows="rows"
    :show-filter="true"
    :available-filters="myCustomFilters"
    @filter="handleFilter"
  /&gt;
&lt;/template&gt;

&lt;script&gt;
export default {
  data() {
    return {
      // Define only the filters you need
      myCustomFilters: [
        { id: 'text', label: 'Text Search', icon: 'search' },
        { id: 'number', label: 'Number Range', icon: 'filter' },
        { id: 'date', label: 'Date Range', icon: 'filter' },
        { id: 'select', label: 'Select Options', icon: 'filter' },
        // Add or remove filters as needed for your use case
      ],
      columns: [
        { key: 'name', label: 'Product Name', sortable: true },
        { key: 'price', label: 'Price', sortable: true, type: 'number' },
        // ... more columns
      ],
      rows: [ /* your data */ ]
    }
  }
}
&lt;/script&gt;</code></pre>
      </div>

      <h3>Filter Type Interface:</h3>
      <div class="code-block">
        <pre><code>interface FilterType {
  id: string;        // Unique identifier: 'text', 'number', 'date', 'select', 'toggle', etc.
  label: string;     // Display label shown in filter panel
  icon: string;      // Icon name from your icon system
}</code></pre>
      </div>

      <h3>Available Filter Types (Default):</h3>
      <div class="filter-types-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Label</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>text</code></td>
              <td>Text</td>
              <td>Simple text input filter</td>
            </tr>
            <tr>
              <td><code>number</code></td>
              <td>Number</td>
              <td>Number comparison filter with operators</td>
            </tr>
            <tr>
              <td><code>date</code></td>
              <td>Date</td>
              <td>Date range filter</td>
            </tr>
            <tr>
              <td><code>select</code></td>
              <td>Select</td>
              <td>Multiple selection filter</td>
            </tr>
            <tr>
              <td><code>toggle</code></td>
              <td>Toggle</td>
              <td>Boolean on/off/any filter</td>
            </tr>
            <tr>
              <td><code>amount</code></td>
              <td>Amount 💰</td>
              <td>Currency/amount range filter</td>
            </tr>
            <tr>
              <td><code>day</code></td>
              <td>Day 📅</td>
              <td>Day of week filter</td>
            </tr>
            <tr>
              <td><code>like</code></td>
              <td>Like ❤️</td>
              <td>Likes/engagement filter</td>
            </tr>
            <tr>
              <td><code>submission</code></td>
              <td>Submission 📨</td>
              <td>Submission status filter</td>
            </tr>
            <tr>
              <td><code>comment</code></td>
              <td>Comment 💬</td>
              <td>Comment count filter</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Usage Patterns:</h3>
      <div class="usage-patterns">
        <div class="pattern">
          <h4>Pattern 1: Basic Filters</h4>
          <p>Use simple text, number, and date filters for basic data tables:</p>
          <code>availableFilters: ['text', 'number', 'date']</code>
        </div>

        <div class="pattern">
          <h4>Pattern 2: Full-Featured Filters</h4>
          <p>Include all available filter types for complex data analysis:</p>
          <code>availableFilters: [all types]</code>
        </div>

        <div class="pattern">
          <h4>Pattern 3: Domain-Specific Filters</h4>
          <p>Customize for specific use cases (e-commerce, social media, HR, etc.):</p>
          <code>availableFilters: ['amount', 'date', 'select'] // For e-commerce</code>
        </div>
      </div>

      <h3>Dynamic Filter Switching:</h3>
      <div class="code-block">
        <pre><code>// Switch filter sets based on user role or context
computed: {
  availableFilters() {
    if (this.userRole === 'admin') {
      return this.allFilters;
    } else if (this.userRole === 'manager') {
      return this.managerFilters;
    } else {
      return this.basicFilters;
    }
  }
}</code></pre>
      </div>
    </div>

    <!-- Info Section -->
    <div class="info-section">
      <h3>Key Benefits:</h3>
      <ol>
        <li><strong>Flexibility:</strong> Define different filter sets for different tables and use cases</li>
        <li><strong>Control:</strong> Show only the filters that are relevant to your users</li>
        <li><strong>Customization:</strong> Change labels and icons to match your domain terminology</li>
        <li><strong>Scalability:</strong> As your app grows, create filter presets for different modules</li>
        <li><strong>Production Ready:</strong> More granular control than hardcoded defaults</li>
      </ol>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import JalzTable from '../components/Table.vue';

interface FilterType {
  id: string;
  label: string;
  icon: string;
}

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
  name: 'DynamicFiltersExample',
  components: {
    JalzTable,
  },
  data() {
    return {
      columns: [
        { key: 'id', label: 'ID', sortable: true, type: 'number' },
        { key: 'name', label: 'Product Name', sortable: true, type: 'text' },
        { key: 'category', label: 'Category', sortable: true, type: 'text' },
        { key: 'price', label: 'Price ($)', sortable: true, type: 'number' },
        { key: 'stock', label: 'Stock', sortable: true, type: 'number' },
        { key: 'releaseDate', label: 'Release Date', sortable: true, type: 'date' },
        { key: 'inStock', label: 'In Stock', sortable: true, type: 'boolean' },
      ] as TableColumn[],
      rows: [
        {
          id: 1,
          name: 'Laptop Pro',
          category: 'Electronics',
          price: 1299,
          stock: 15,
          releaseDate: '2023-01-15',
          inStock: true,
        },
        {
          id: 2,
          name: 'Wireless Mouse',
          category: 'Accessories',
          price: 29,
          stock: 150,
          releaseDate: '2022-06-20',
          inStock: true,
        },
        {
          id: 3,
          name: 'USB-C Cable',
          category: 'Cables',
          price: 15,
          stock: 0,
          releaseDate: '2022-03-10',
          inStock: false,
        },
        {
          id: 4,
          name: 'Monitor 4K',
          category: 'Electronics',
          price: 599,
          stock: 8,
          releaseDate: '2023-06-01',
          inStock: true,
        },
        {
          id: 5,
          name: 'Mechanical Keyboard',
          category: 'Accessories',
          price: 199,
          stock: 42,
          releaseDate: '2023-02-14',
          inStock: true,
        },
        {
          id: 6,
          name: 'Webcam HD',
          category: 'Electronics',
          price: 79,
          stock: 5,
          releaseDate: '2023-03-22',
          inStock: true,
        },
        {
          id: 7,
          name: 'Desk Lamp',
          category: 'Furniture',
          price: 49,
          stock: 0,
          releaseDate: '2022-11-30',
          inStock: false,
        },
        {
          id: 8,
          name: 'Ergonomic Chair',
          category: 'Furniture',
          price: 399,
          stock: 12,
          releaseDate: '2023-04-05',
          inStock: true,
        },
      ] as TableRow[],
      currentPage: 1,
      perPage: 10,
      activeFilters: [] as any[],
      searchQuery: '',
      tableActions: [
        { id: 'edit', label: 'Edit', icon: 'pencil', event: 'edit' },
        { id: 'delete', label: 'Delete', icon: 'trash', event: 'delete' },
      ],
      currentFilterPreset: 'basic',
      // Different filter presets
      basicFilters: [
        { id: 'text', label: 'Text Search', icon: 'search' },
        { id: 'number', label: 'Number', icon: 'filter' },
        { id: 'date', label: 'Date', icon: 'filter' },
      ] as FilterType[],
      advancedFilters: [
        { id: 'text', label: 'Text', icon: 'search' },
        { id: 'number', label: 'Number', icon: 'filter' },
        { id: 'date', label: 'Date', icon: 'filter' },
        { id: 'select', label: 'Select', icon: 'filter' },
        { id: 'toggle', label: 'Toggle', icon: 'filter' },
        { id: 'amount', label: 'Amount 💰', icon: 'filter' },
      ] as FilterType[],
      customFilters: [
        { id: 'text', label: 'Text Search', icon: 'search' },
        { id: 'number', label: 'Price Range', icon: 'filter' },
        { id: 'date', label: 'Release Date', icon: 'filter' },
        { id: 'select', label: 'Category', icon: 'filter' },
      ] as FilterType[],
      availableFilters: [] as FilterType[],
    };
  },
  computed: {
    isBasicFilters(): boolean {
      return this.currentFilterPreset === 'basic';
    },
    isAdvancedFilters(): boolean {
      return this.currentFilterPreset === 'advanced';
    },
    isCustomFilters(): boolean {
      return this.currentFilterPreset === 'custom';
    },
  },
  mounted() {
    // Set default filters to basic
    this.availableFilters = this.basicFilters;
  },
  methods: {
    setBasicFilters() {
      this.availableFilters = this.basicFilters;
      this.currentFilterPreset = 'basic';
      this.activeFilters = [];
    },
    setAdvancedFilters() {
      this.availableFilters = this.advancedFilters;
      this.currentFilterPreset = 'advanced';
      this.activeFilters = [];
    },
    setCustomFilters() {
      this.availableFilters = this.customFilters;
      this.currentFilterPreset = 'custom';
      this.activeFilters = [];
    },
    handleFilter(filters: any[]) {
      this.activeFilters = filters;
      console.log('Active filters:', filters);
    },
    handleSearch(query: string) {
      this.searchQuery = query;
      console.log('Search query:', query);
    },
    handleSort(sortData: { field: string; order: string }) {
      console.log('Sort:', sortData);
    },
    handlePageChange(page: number) {
      this.currentPage = page;
    },
    handlePerPageChange(perPage: number) {
      this.perPage = perPage;
      this.currentPage = 1;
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

/* Configuration Section */
.config-section {
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.config-section h2 {
  color: #333;
  font-size: 1.3rem;
  margin-bottom: 1rem;
}

.config-section h3 {
  color: #555;
  font-size: 1rem;
  margin-bottom: 0.5rem;
  margin-top: 1rem;
}

.hint {
  color: #999;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  font-style: italic;
}

.config-section ul {
  margin: 1rem 0;
  padding-left: 2rem;
  color: #666;
  line-height: 1.6;
}

.config-section li {
  margin-bottom: 0.5rem;
}

.filter-config-display {
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 1rem;
  margin-top: 1rem;
}

.filter-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.5rem;
}

.filter-config-item {
  background-color: #ad5160;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-size: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.filter-id {
  font-weight: 600;
  font-size: 0.9rem;
}

.filter-label {
  font-size: 0.75rem;
  opacity: 0.9;
}

.preset-buttons {
  margin-top: 1.5rem;
}

.preset-buttons h3 {
  margin-bottom: 1rem;
}

.preset-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.preset-btn {
  padding: 0.75rem 1.5rem;
  background-color: #f0f0f0;
  border: 2px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.3s;
  font-weight: 500;
  color: #333;
}

.preset-btn:hover {
  background-color: #ad5160;
  color: white;
  border-color: #ad5160;
}

.preset-btn.active {
  background-color: #ad5160;
  color: white;
  border-color: #ad5160;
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

/* Code Section */
.code-section {
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.code-section h2 {
  color: #333;
  font-size: 1.3rem;
  margin-bottom: 1rem;
}

.code-section h3 {
  color: #555;
  font-size: 1rem;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
}

.code-section p {
  color: #666;
  margin-bottom: 1rem;
}

code {
  background-color: #f5f5f5;
  padding: 0.2rem 0.5rem;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  color: #d63384;
}

.code-block {
  background-color: #2d2d2d;
  color: #f8f8f2;
  padding: 1.5rem;
  border-radius: 6px;
  overflow-x: auto;
  margin-bottom: 1rem;
}

.code-block pre {
  margin: 0;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  line-height: 1.5;
}

.filter-types-table {
  width: 100%;
  margin-bottom: 1.5rem;
  overflow-x: auto;
}

.filter-types-table table {
  width: 100%;
  border-collapse: collapse;
  background-color: #f9f9f9;
}

.filter-types-table thead {
  background-color: #ad5160;
  color: white;
}

.filter-types-table th,
.filter-types-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.filter-types-table code {
  background-color: white;
  color: #d63384;
  padding: 0.2rem 0.4rem;
}

.usage-patterns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.pattern {
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 1rem;
}

.pattern h4 {
  margin: 0 0 0.5rem 0;
  color: #ad5160;
}

.pattern p {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
}

.pattern code {
  background-color: white;
  display: block;
  padding: 0.5rem;
  margin-top: 0.5rem;
  border-radius: 3px;
  font-size: 0.85rem;
}

/* Info Section */
.info-section {
  background-color: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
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

  .preset-buttons {
    flex-direction: column;
  }

  .preset-btn {
    width: 100%;
  }

  h1 {
    font-size: 1.5rem;
  }

  .code-block {
    font-size: 0.75rem;
  }
}
</style>
