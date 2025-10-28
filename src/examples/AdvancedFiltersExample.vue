<template>
  <div class="advanced-filters-example">
    <div class="header">
      <h1>Advanced Filter System Example</h1>
      <p class="subtitle">
        Complete example showing all filter types: Amount, Day, Like, Submission, Comment
      </p>
    </div>

    <div class="controls">
      <div class="control-group">
        <label class="checkbox-label">
          <input v-model="enableAutoFetch" type="checkbox" />
          Enable Auto Fetch on Filter Changes
        </label>
      </div>

      <button @click="fetchDataWithCurrentFilters" class="btn-fetch">
        Fetch Data
      </button>

      <button @click="showFilterDetails" class="btn-info">
        Show Filter Details
      </button>
    </div>

    <!-- Table with Advanced Filters -->
    <JalzTable
      title="Products & Submissions"
      :columns="columns"
      :rows="filteredRows"
      :loading="isLoading"
      :show-filter="true"
      :show-search="true"
      :show-pagination="false"
      :enable-auto-fetch="enableAutoFetch"
      :on-fetch-data="onTableFetchData"
      @filter="onFiltersChanged"
      @search="onSearch"
    />

    <!-- Filter Details Modal -->
    <div v-if="showDetails" class="modal-overlay" @click="showFilterDetails">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h2>Filter Details</h2>
          <button @click="showFilterDetails" class="close-btn">✕</button>
        </div>
        <div class="modal-body">
          <pre v-if="currentFilters.length > 0">{{ JSON.stringify(currentFilters, null, 2) }}</pre>
          <p v-else class="empty-message">No filters applied</p>

          <hr />

          <h3>API Query Parameters</h3>
          <pre>{{ JSON.stringify(filterQueryParams, null, 2) }}</pre>

          <hr />

          <h3>Filter Validation</h3>
          <div v-if="validationResult.isValid" class="validation-success">
            ✓ All filters are valid
          </div>
          <div v-else class="validation-errors">
            <p v-for="error in validationResult.errors" :key="error" class="error-message">
              ✗ {{ error }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- API Response Display -->
    <div v-if="apiResponse" class="response-section">
      <h3>API Response</h3>
      <div class="response-box">
        <pre>{{ JSON.stringify(apiResponse, null, 2) }}</pre>
      </div>
    </div>

    <!-- Instructions -->
    <div class="instructions">
      <h2>How to Use Each Filter Type</h2>

      <div class="instruction-group">
        <h3>💰 Amount Filter</h3>
        <p>
          Filters data by amount/price with operators: equals, greater than, less than, between, etc.
        </p>
        <code>{ type: 'amount', operator: 'between', value: [100, 500] }</code>
      </div>

      <div class="instruction-group">
        <h3>📅 Day Filter</h3>
        <p>
          Filters by day of week. Perfect for scheduling, event filtering, etc.
        </p>
        <code>{ type: 'day', value: ['Monday', 'Wednesday', 'Friday'] }</code>
      </div>

      <div class="instruction-group">
        <h3>❤️ Like Filter</h3>
        <p>
          Filters items by like/favorite status with optional minimum count.
        </p>
        <code>{ type: 'like', value: { status: 'liked', minLikes: 10 } }</code>
      </div>

      <div class="instruction-group">
        <h3>📨 Submission Filter</h3>
        <p>
          Filters submissions by status (Pending, Approved, Rejected, In Review) with optional date range.
        </p>
        <code>{ type: 'submission', value: { statuses: ['Approved', 'Pending'], fromDate: '2024-01-01' } }</code>
      </div>

      <div class="instruction-group">
        <h3>💬 Comment Filter</h3>
        <p>
          Filters by comment count, comment text search, and approval status.
        </p>
        <code>{ type: 'comment', value: { countOperator: 'gte', count: 5, status: 'approved' } }</code>
      </div>

      <div class="instruction-group">
        <h3>🔧 API Integration</h3>
        <p>Use the FilterSystem utility to convert filters to API queries:</p>
        <code>
          import { fetchWithFilters } from '@/utils/filterSystem';<br />
          await fetchWithFilters(filters, &#123; endpoint: '/api/data' &#125;);
        </code>
      </div>

      <div class="instruction-group">
        <h3>⚙️ Table Props</h3>
        <p>Key props for the advanced table:</p>
        <ul>
          <li><code>:enable-auto-fetch="true"</code> - Auto fetch when filters change</li>
          <li><code>:on-fetch-data="callback"</code> - Callback for filter changes</li>
          <li><code>@filter="onFiltersChanged"</code> - Emitted when filters update</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import JalzTable from '@/components/Table.vue';
import { filtersToQuery, validateFilters, getFilterDescription } from '@/utils/filterSystem';

interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  type?: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  submittedDay: string;
  likes: number;
  status: string;
  comments: number;
}

export default defineComponent({
  name: 'AdvancedFiltersExample',
  components: {
    JalzTable,
  },
  data() {
    return {
      enableAutoFetch: false,
      isLoading: false,
      showDetails: false,
      currentFilters: [] as any[],
      filterQueryParams: {} as any,
      validationResult: { isValid: true, errors: [] as string[] },
      apiResponse: null as any,

      columns: [
        { key: 'id', label: 'ID', sortable: true, type: 'number' },
        { key: 'name', label: 'Product Name', sortable: true, type: 'text' },
        { key: 'price', label: 'Price', sortable: true, type: 'number' },
        { key: 'submittedDay', label: 'Submitted On', type: 'text' },
        { key: 'likes', label: 'Likes', sortable: true, type: 'number' },
        { key: 'status', label: 'Status', type: 'select' },
        { key: 'comments', label: 'Comments', sortable: true, type: 'number' },
      ] as TableColumn[],

      products: [
        { id: 1, name: 'Widget A', price: 150, submittedDay: 'Monday', likes: 25, status: 'Approved', comments: 5 },
        { id: 2, name: 'Widget B', price: 250, submittedDay: 'Wednesday', likes: 12, status: 'Pending', comments: 3 },
        { id: 3, name: 'Gadget C', price: 450, submittedDay: 'Friday', likes: 45, status: 'Approved', comments: 12 },
        { id: 4, name: 'Tool D', price: 85, submittedDay: 'Tuesday', likes: 8, status: 'Rejected', comments: 1 },
        { id: 5, name: 'Device E', price: 500, submittedDay: 'Thursday', likes: 72, status: 'Approved', comments: 25 },
        { id: 6, name: 'Item F', price: 320, submittedDay: 'Monday', likes: 15, status: 'In Review', comments: 7 },
        { id: 7, name: 'Object G', price: 175, submittedDay: 'Wednesday', likes: 33, status: 'Approved', comments: 8 },
        { id: 8, name: 'Component H', price: 220, submittedDay: 'Friday', likes: 9, status: 'Pending', comments: 2 },
      ] as Product[],

      filteredRows: [] as Product[],
    };
  },

  mounted() {
    this.filteredRows = [...this.products];
  },

  methods: {
    onFiltersChanged(filters: any[]) {
      this.currentFilters = filters;
      this.filterQueryParams = filtersToQuery(filters);
      this.validationResult = validateFilters(filters);

      // Client-side filtering demo
      this.applyFiltersLocally(filters);
    },

    onTableFetchData(filters: any[]) {
      // This is called when auto-fetch is enabled and filters change
      console.log('Fetching data with filters:', filters);
      this.fetchDataWithCurrentFilters();
    },

    onSearch(query: string) {
      console.log('Search query:', query);
      // Implement search logic
    },

    applyFiltersLocally(filters: any[]) {
      let filtered = [...this.products];

      filters.forEach((filter) => {
        if (!filter.enabled && filter.enabled !== undefined) {
          return; // Skip disabled filters
        }

        if (filter.type === 'amount' && filter.key.includes('price')) {
          const price = filter.value;
          if (filter.operator === 'between') {
            filtered = filtered.filter(p => p.price >= price[0] && p.price <= price[1]);
          } else if (filter.operator === 'gt') {
            filtered = filtered.filter(p => p.price > price);
          } else if (filter.operator === 'lt') {
            filtered = filtered.filter(p => p.price < price);
          } else if (filter.operator === 'gte') {
            filtered = filtered.filter(p => p.price >= price);
          } else if (filter.operator === 'lte') {
            filtered = filtered.filter(p => p.price <= price);
          }
        }

        if (filter.type === 'day' && Array.isArray(filter.value)) {
          filtered = filtered.filter(p => filter.value.includes(p.submittedDay));
        }

        if (filter.type === 'like' && filter.value?.status === 'liked') {
          const minLikes = filter.value.minLikes || 0;
          filtered = filtered.filter(p => p.likes >= minLikes);
        }

        if (filter.type === 'submission' && filter.value?.statuses) {
          filtered = filtered.filter(p => filter.value.statuses.includes(p.status));
        }

        if (filter.type === 'comment' && filter.value?.countOperator) {
          const count = filter.value.count;
          if (filter.value.countOperator === 'gte') {
            filtered = filtered.filter(p => p.comments >= count);
          } else if (filter.value.countOperator === 'lte') {
            filtered = filtered.filter(p => p.comments <= count);
          } else if (filter.value.countOperator === 'gt') {
            filtered = filtered.filter(p => p.comments > count);
          } else if (filter.value.countOperator === 'lt') {
            filtered = filtered.filter(p => p.comments < count);
          }
        }
      });

      this.filteredRows = filtered;
    },

    async fetchDataWithCurrentFilters() {
      this.isLoading = true;
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        // In a real scenario, you would use:
        // import { fetchWithFilters } from '@/utils/filterSystem';
        // const response = await fetchWithFilters(this.currentFilters, {
        //   endpoint: '/api/products',
        //   onSuccess: (data) => { this.apiResponse = data; }
        // });

        // Demo response
        this.apiResponse = {
          success: true,
          message: 'Data fetched successfully',
          filters: this.filterQueryParams,
          count: this.filteredRows.length,
          data: this.filteredRows,
          timestamp: new Date().toISOString(),
        };

        console.log('API Response:', this.apiResponse);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        this.isLoading = false;
      }
    },

    showFilterDetails() {
      this.showDetails = !this.showDetails;
    },
  },
});
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.advanced-filters-example {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #f8f9fa;
}

.header {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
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

.controls {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  align-items: center;
}

.control-group {
  display: flex;
  align-items: center;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.95rem;
  user-select: none;
}

.btn-fetch,
.btn-info {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #ad5160 0%, #8b3f4b 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(173, 81, 96, 0.3);
}

.btn-fetch:hover,
.btn-info:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(173, 81, 96, 0.4);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 12px;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem;
  border-bottom: 1px solid #e0e0e0;
  position: sticky;
  top: 0;
  background: white;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: #1a1a1a;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #999;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #333;
}

.modal-body {
  padding: 2rem;
}

.modal-body pre {
  background: #f5f5f5;
  padding: 1rem;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 0.85rem;
  line-height: 1.5;
}

.empty-message {
  text-align: center;
  color: #999;
  padding: 2rem;
}

.validation-success {
  padding: 1rem;
  background: #e8f5e9;
  border-left: 4px solid #388e3c;
  border-radius: 4px;
  color: #388e3c;
  font-weight: 600;
}

.validation-errors {
  padding: 1rem;
  background: #ffebee;
  border-left: 4px solid #c2185b;
  border-radius: 4px;
}

.error-message {
  margin: 0.5rem 0;
  color: #c2185b;
}

/* Response Section */
.response-section {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  margin-top: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.response-section h3 {
  margin-top: 0;
  color: #1a1a1a;
}

.response-box {
  background: #f5f5f5;
  padding: 1.5rem;
  border-radius: 8px;
  overflow-x: auto;
  max-height: 400px;
  overflow-y: auto;
}

.response-box pre {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.5;
  color: #333;
}

/* Instructions */
.instructions {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  margin-top: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.instructions h2 {
  margin-top: 0;
  color: #1a1a1a;
  font-size: 1.5rem;
}

.instruction-group {
  margin: 2rem 0;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #ad5160;
}

.instruction-group h3 {
  margin: 0 0 0.5rem 0;
  color: #1a1a1a;
  font-size: 1.1rem;
}

.instruction-group p {
  margin: 0 0 1rem 0;
  color: #666;
  line-height: 1.6;
}

.instruction-group code {
  display: block;
  background: white;
  padding: 1rem;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  overflow-x: auto;
  line-height: 1.5;
  color: #333;
}

.instruction-group ul {
  margin: 1rem 0 0 1.5rem;
  padding: 0;
}

.instruction-group li {
  margin: 0.5rem 0;
  color: #666;
}

.instruction-group code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .advanced-filters-example {
    padding: 1rem;
  }

  .header {
    padding: 1.5rem;
  }

  h1 {
    font-size: 1.5rem;
  }

  .controls {
    flex-direction: column;
    align-items: stretch;
  }

  .btn-fetch,
  .btn-info {
    width: 100%;
  }

  .modal {
    width: 95%;
  }
}
</style>
