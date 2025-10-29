<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-content">
        <h1>Jalz Table - Vue 3 Data Table Component</h1>
        <p>Native CSS • Themeable • Zero Dependencies</p>
      </div>
      <div class="header-controls">
        <button
          class="theme-toggle"
          @click="toggleTheme"
        >
          {{ isDarkMode ? '☀️ Light' : '🌙 Dark' }}
        </button>
      </div>
    </header>

    <main class="app-main">
      <!-- Demo Tabs -->
      <div class="demo-tabs">
        <button
          v-for="tab in tabs"
          :key="tab"
          :class="['tab-button', { active: activeTab === tab }]"
          @click="activeTab = tab"
        >
          {{ tab }}
        </button>
      </div>

      <!-- Basic Table Demo -->
      <section v-show="activeTab === 'Basic Table'" class="demo-section">
        <h2>Basic Table</h2>
        <p>Simple table with columns and data</p>

        <Table
          :columns="basicColumns"
          :rows="basicRows"
          title="Users"
          show-header
        />
      </section>

      <!-- Table with Features Demo -->
      <section v-show="activeTab === 'Full Features'" class="demo-section">
        <h2>Table with All Features</h2>
        <p>Search, Sort, Filter, Pagination, and Actions</p>

        <Table
          :columns="advancedColumns"
          :rows="filteredAndSortedRows"
          :title="`Users (${advancedRows.length} total)`"
          show-header
          show-search
          show-filter
          show-pagination
          :total="advancedRows.length"
          :current-page="currentPage"
          :per-page="perPage"
          striped
          hoverable
          :actions="tableActions"
          :sort-by="sortBy"
          :sort-order="sortOrder"
          enable-auto-fetch
          @search="handleSearch"
          @sort="handleSort"
          @page-change="currentPage = $event"
          @per-page-change="perPage = $event"
          @filter="handleFilter"
          @edit-row="handleEdit"
          @delete-row="handleDelete"
          @add-new="handleAddNew"
        />
      </section>

      <!-- Components Demo -->
      <section v-show="activeTab === 'Components'" class="demo-section">
        <h2>Base Components</h2>

        <div class="components-grid">
          <!-- Buttons -->
          <div class="component-demo">
            <h3>Button Component</h3>
            <div class="button-group">
              <Button variant="primary" size="md">Primary</Button>
              <Button variant="secondary" size="md">Secondary</Button>
              <Button variant="danger" size="md">Danger</Button>
              <Button variant="success" size="md">Success</Button>
              <Button variant="warning" size="md">Warning</Button>
              <Button variant="info" size="md">Info</Button>
            </div>
            <div class="button-group">
              <Button variant="primary" size="sm">Small</Button>
              <Button variant="primary" size="md">Medium</Button>
              <Button variant="primary" size="lg">Large</Button>
            </div>
          </div>

          <!-- Icons -->
          <div class="component-demo">
            <h3>Icon Component</h3>
            <div class="icons-grid">
              <div class="icon-item">
                <Icon icon="search" size="24" />
                <p>search</p>
              </div>
              <div class="icon-item">
                <Icon icon="filter" size="24" />
                <p>filter</p>
              </div>
              <div class="icon-item">
                <Icon icon="pencil" size="24" />
                <p>pencil</p>
              </div>
              <div class="icon-item">
                <Icon icon="trash" size="24" />
                <p>trash</p>
              </div>
              <div class="icon-item">
                <Icon icon="download" size="24" />
                <p>download</p>
              </div>
              <div class="icon-item">
                <Icon icon="upload" size="24" />
                <p>upload</p>
              </div>
              <div class="icon-item">
                <Icon icon="chevrondown" size="24" />
                <p>chevrondown</p>
              </div>
              <div class="icon-item">
                <Icon icon="chevronup" size="24" />
                <p>chevronup</p>
              </div>
            </div>
          </div>

          <!-- Toggle -->
          <div class="component-demo">
            <h3>Toggle Component</h3>
            <div class="toggle-group">
              <label>
                <span>Enabled: {{ toggleValue ? 'Yes' : 'No' }}</span>
                <Toggle v-model="toggleValue" size="md" />
              </label>
              <label>
                <span>Small Toggle</span>
                <Toggle v-model="toggleValue2" size="sm" />
              </label>
              <label>
                <span>Large Toggle</span>
                <Toggle v-model="toggleValue3" size="lg" />
              </label>
            </div>
          </div>

          <!-- Pagination -->
          <div class="component-demo">
            <h3>Pagination Component</h3>
            <Pagination
              :total="100"
              :current-page="paginationPage"
              :per-page="10"
              @update:current-page="paginationPage = $event"
              @update:per-page="perPage = $event"
            />
          </div>
        </div>
      </section>

      <!-- Filters Demo -->
      <section v-show="activeTab === 'Filters'" class="demo-section">
        <h2>Filter Components</h2>

        <div class="filters-grid">
          <div class="filter-demo">
            <h3>Switch Filter</h3>
            <SwitchFilter v-model="switchFilterValue" />
            <p>Value: {{ switchFilterValue }}</p>
          </div>

          <div class="filter-demo">
            <h3>Select Filter</h3>
            <FilterSelect
              :list="filterOptions"
              :model-value="selectFilterValue"
              is-search
              @apply="selectFilterValue = $event"
            />
            <p>Selected: {{ selectFilterValue }}</p>
          </div>

          <div class="filter-demo">
            <h3>Currency Filter</h3>
            <CurrencyFilter
              :initial-min-amount="100"
              :initial-max-amount="5000"
              currency-symbol="$"
              @apply="handleCurrencyFilter"
            />
          </div>

          <div class="filter-demo">
            <h3>Date Filter</h3>
            <DateFilter
              :initial-value="30"
              initial-unit="Day(s)"
              @apply="handleDateFilter"
            />
          </div>

          <div class="filter-demo">
            <h3>Custom Number Filter</h3>
            <CustomNumberFilter
              :model-value="{ operator: 'eq', value: null }"
              @apply="handleNumberFilter"
            />
          </div>

          <div class="filter-demo">
            <h3>Filter Label (Radio)</h3>
            <FilterLabel
              :list="labelFilterOptions"
              :model-value="labelFilterValue"
              @apply="labelFilterValue = $event"
            />
          </div>
        </div>
      </section>

      <!-- Theming Demo -->
      <section v-show="activeTab === 'Theming'" class="demo-section">
        <h2>CSS Variables & Theming</h2>

        <div class="theming-info">
          <p>All colors, spacing, and styling use CSS variables for easy customization:</p>

          <div class="color-grid">
            <div class="color-box">
              <div class="color-swatch" style="background-color: var(--color-primary)"></div>
              <span>--color-primary</span>
            </div>
            <div class="color-box">
              <div class="color-swatch" style="background-color: var(--color-primary-light)"></div>
              <span>--color-primary-light</span>
            </div>
            <div class="color-box">
              <div class="color-swatch" style="background-color: var(--color-primary-dark)"></div>
              <span>--color-primary-dark</span>
            </div>
            <div class="color-box">
              <div class="color-swatch" style="background-color: var(--color-bg)"></div>
              <span>--color-bg</span>
            </div>
            <div class="color-box">
              <div class="color-swatch" style="background-color: var(--color-border)"></div>
              <span>--color-border</span>
            </div>
            <div class="color-box">
              <div class="color-swatch" style="background-color: var(--color-success)"></div>
              <span>--color-success</span>
            </div>
            <div class="color-box">
              <div class="color-swatch" style="background-color: var(--color-warning)"></div>
              <span>--color-warning</span>
            </div>
            <div class="color-box">
              <div class="color-swatch" style="background-color: var(--color-error)"></div>
              <span>--color-error</span>
            </div>
          </div>

          <h3>Theme Support</h3>
          <p>Click the theme toggle button in the header to switch between light and dark modes.</p>
          <p>The component uses <code>[data-theme="dark"]</code> selector for dark mode CSS.</p>
        </div>
      </section>

      <!-- Documentation -->
      <section v-show="activeTab === 'Documentation'" class="demo-section">
        <h2>Documentation</h2>

        <div class="docs-content">
          <h3>Quick Start</h3>
          <pre><code>npm install jalz-table

// In your Vue component
import { Table, Button, Icon } from 'jalz-table'
import 'jalz-table/dist/styles/variables.css'
import 'jalz-table/dist/styles/base.css'</code></pre>

          <h3>Available Components</h3>
          <ul>
            <li><strong>Table</strong> - Main data table component</li>
            <li><strong>Button</strong> - Reusable button component</li>
            <li><strong>Icon</strong> - SVG icon component</li>
            <li><strong>Toggle</strong> - Switch toggle component</li>
            <li><strong>Pagination</strong> - Pagination controls</li>
            <li><strong>Empty</strong> - Empty state component</li>
          </ul>

          <h3>Available Filters</h3>
          <ul>
            <li><strong>SwitchFilter</strong> - Toggle filter</li>
            <li><strong>FilterSelect</strong> - Multi-select filter</li>
            <li><strong>CurrencyFilter</strong> - Range filter for amounts</li>
            <li><strong>DateFilter</strong> - Relative date filter</li>
            <li><strong>DatePicker</strong> - Absolute date range picker</li>
            <li><strong>CustomTextFilter</strong> - Text multi-select</li>
            <li><strong>CustomNumberFilter</strong> - Number with operators</li>
            <li><strong>CustomDateFilter</strong> - Advanced date filter</li>
            <li><strong>FilterLabel</strong> - Radio selector</li>
            <li><strong>FilterCustom</strong> - Generic custom filter</li>
          </ul>

          <h3>Available Utilities</h3>
          <ul>
            <li><code>formatNumber()</code> - Format numbers with separators</li>
            <li><code>formatDecimal()</code> - Format decimal numbers</li>
            <li><code>formatDate()</code> - Format dates</li>
            <li><code>debounce()</code> - Debounce function calls</li>
            <li><code>throttle()</code> - Throttle function calls</li>
            <li><code>isEmpty()</code> - Check if value is empty</li>
            <li>...and more in the utilities</li>
          </ul>

          <h3>For Complete Documentation</h3>
          <ul>
            <li>📖 <strong>README.md</strong> - Overview and quick start</li>
            <li>📚 <strong>USAGE.md</strong> - Comprehensive usage guide</li>
            <li>🔧 <strong>API.md</strong> - Complete API reference</li>
            <li>⚡ <strong>QUICKSTART.md</strong> - 5-minute setup</li>
          </ul>
        </div>
      </section>
    </main>

    <footer class="app-footer">
      <p>Jalz Table v1.0.0 - Built with Vue 3 and Native CSS</p>
      <p><a href="https://github.com" target="_blank">GitHub</a> | <a href="https://npm.im/jalz-table" target="_blank">npm</a></p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Table from './components/Table.vue'
import Button from './components/base/Button.vue'
import Icon from './components/base/Icon.vue'
import Toggle from './components/base/Toggle.vue'
import Pagination from './components/base/Pagination.vue'
import SwitchFilter from './components/filters/SwitchFilter.vue'
import FilterSelect from './components/filters/Select.vue'
import CurrencyFilter from './components/filters/Currency.vue'
import DateFilter from './components/filters/Date.vue'
import CustomNumberFilter from './components/filters/CustomNumber.vue'
import FilterLabel from './components/filters/FilterLabel.vue'

// Theme
const isDarkMode = ref(false)
const toggleTheme = () => {
  isDarkMode.value = !isDarkMode.value
  if (isDarkMode.value) {
    document.documentElement.setAttribute('data-theme', 'dark')
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
}

// Tabs
const tabs = ['Basic Table', 'Full Features', 'Components', 'Filters', 'Theming', 'Documentation']
const activeTab = ref('Basic Table')

// Basic Table Data
const basicColumns = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', sortable: true },
]

const basicRows = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Editor' },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'Viewer' },
]

// Advanced Table Data
const advancedColumns = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'joinDate', label: 'Join Date', sortable: true },
]

const advancedRows = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active', joinDate: '2023-01-15' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active', joinDate: '2023-02-20' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Editor', status: 'Inactive', joinDate: '2023-03-10' },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'Viewer', status: 'Active', joinDate: '2023-04-05' },
  { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', role: 'User', status: 'Active', joinDate: '2023-05-12' },
  { id: 6, name: 'Diana Prince', email: 'diana@example.com', role: 'Admin', status: 'Active', joinDate: '2023-06-18' },
  { id: 7, name: 'Evan Davis', email: 'evan@example.com', role: 'User', status: 'Inactive', joinDate: '2023-07-22' },
  { id: 8, name: 'Fiona Green', email: 'fiona@example.com', role: 'Editor', status: 'Active', joinDate: '2023-08-30' },
]

const searchQuery = ref('')
const currentPage = ref(1)
const perPage = ref(5)
const sortBy = ref('')
const sortOrder = ref<'asc' | 'desc'>('asc')

const filteredAndSortedRows = computed(() => {
  let result = advancedRows.filter(row =>
    Object.values(row).some(val =>
      String(val).toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  )

  if (sortBy.value) {
    result.sort((a: any, b: any) => {
      const aVal = a[sortBy.value]
      const bVal = b[sortBy.value]
      if (aVal < bVal) return sortOrder.value === 'asc' ? -1 : 1
      if (aVal > bVal) return sortOrder.value === 'asc' ? 1 : -1
      return 0
    })
  }

  const start = (currentPage.value - 1) * perPage.value
  return result.slice(start, start + perPage.value)
})

const tableActions = [
  { id: 'edit', label: 'Edit', event: 'edit-row', icon: 'pencil' },
  { id: 'delete', label: 'Delete', event: 'delete-row', icon: 'trash' },
]

const handleSearch = (query: string) => {
  searchQuery.value = query
  currentPage.value = 1
}

const handleSort = ({ field, order }: { field: string; order: 'asc' | 'desc' }) => {
  sortBy.value = field
  sortOrder.value = order
  currentPage.value = 1 // Reset to first page when sorting changes
}

const handleFilter = (filters: any) => {
  console.log('Filters applied:', filters)
  currentPage.value = 1 // Reset to first page when filters change
}

const handleEdit = (row: any) => {
  console.log('Edit row:', row)
  alert(`Edit: ${row.name} (ID: ${row.id})`)
}

const handleDelete = (row: any) => {
  console.log('Delete row:', row)
  alert(`Delete: ${row.name} (ID: ${row.id})`)
}

const handleAddNew = () => {
  console.log('Add new row')
  alert('Add new row clicked')
}

// Components
const toggleValue = ref(false)
const toggleValue2 = ref(true)
const toggleValue3 = ref(false)
const paginationPage = ref(1)

// Filter Components
const switchFilterValue = ref(false)
const selectFilterValue = ref([])
const labelFilterValue = ref('')

const filterOptions = ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5']
const labelFilterOptions = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
]

const handleCurrencyFilter = (data: any) => {
  console.log('Currency filter:', data)
}

const handleDateFilter = (data: any) => {
  console.log('Date filter:', data)
}

const handleNumberFilter = (data: any) => {
  console.log('Number filter:', data)
}
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg);
  color: var(--color-text);
}

.app-header {
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white;
  padding: var(--spacing-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-content h1 {
  margin: 0;
  font-size: 2rem;
  font-weight: bold;
}

.header-content p {
  margin: var(--spacing-sm) 0 0 0;
  opacity: 0.9;
}

.theme-toggle {
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: bold;
  transition: all var(--transition-fast);
}

.theme-toggle:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

.app-main {
  flex: 1;
  padding: var(--spacing-lg);
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
}

.demo-tabs {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
  flex-wrap: wrap;
  border-bottom: 2px solid var(--color-border);
}

.tab-button {
  padding: var(--spacing-sm) var(--spacing-md);
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
  font-weight: 500;
  transition: all var(--transition-fast);
  margin-bottom: -2px;
}

.tab-button:hover {
  color: var(--color-text);
}

.tab-button.active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}

.demo-section {
  background: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.demo-section h2 {
  margin-top: 0;
  margin-bottom: var(--spacing-sm);
  color: var(--color-text);
}

.demo-section > p {
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-lg);
}

.components-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--spacing-lg);
}

.component-demo {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
}

.component-demo h3 {
  margin-top: 0;
  margin-bottom: var(--spacing-md);
  font-size: 1rem;
}

.button-group {
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
  margin-bottom: var(--spacing-md);
}

.icons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(60px, 1fr));
  gap: var(--spacing-md);
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
  text-align: center;
}

.icon-item p {
  margin: 0;
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.toggle-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.toggle-group label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) 0;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--spacing-lg);
}

.filter-demo {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
}

.filter-demo h3 {
  margin-top: 0;
  margin-bottom: var(--spacing-md);
  font-size: 1rem;
}

.filter-demo p {
  margin: var(--spacing-md) 0 0 0;
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.color-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--spacing-md);
  margin: var(--spacing-lg) 0;
}

.color-box {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  align-items: center;
}

.color-swatch {
  width: 100%;
  height: 80px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
}

.color-box span {
  font-size: 0.875rem;
  text-align: center;
  font-family: monospace;
  color: var(--color-text-secondary);
}

.theming-info {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
}

.theming-info h3 {
  margin-top: var(--spacing-lg);
  margin-bottom: var(--spacing-sm);
}

.theming-info p {
  margin: var(--spacing-sm) 0;
  color: var(--color-text-secondary);
}

.theming-info code {
  background: var(--color-bg-secondary);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.875rem;
}

.docs-content {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
}

.docs-content pre {
  background: var(--color-bg-secondary);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  overflow-x: auto;
  margin: var(--spacing-md) 0;
}

.docs-content code {
  font-family: monospace;
  font-size: 0.875rem;
}

.docs-content ul {
  margin: var(--spacing-md) 0;
  padding-left: var(--spacing-lg);
}

.docs-content li {
  margin: var(--spacing-sm) 0;
}

.app-footer {
  background: var(--color-bg-secondary);
  border-top: 1px solid var(--color-border);
  padding: var(--spacing-lg);
  text-align: center;
  color: var(--color-text-secondary);
}

.app-footer p {
  margin: var(--spacing-sm) 0;
}

.app-footer a {
  color: var(--color-primary);
  text-decoration: none;
}

.app-footer a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .app-header {
    flex-direction: column;
    gap: var(--spacing-md);
    text-align: center;
  }

  .header-content h1 {
    font-size: 1.5rem;
  }

  .demo-tabs {
    flex-direction: column;
    border-bottom: none;
    border-left: 3px solid var(--color-border);
    padding-left: var(--spacing-md);
  }

  .tab-button {
    border-bottom: none;
    border-left: 3px solid transparent;
    margin-bottom: 0;
    margin-left: -1.5rem;
    padding-left: var(--spacing-md);
  }

  .tab-button.active {
    border-bottom: none;
    border-left-color: var(--color-primary);
  }

  .app-main {
    padding: var(--spacing-md);
  }

  .components-grid,
  .filters-grid {
    grid-template-columns: 1fr;
  }
}
</style>
