<template>
  <div class="select-filter">
    <!-- Search box -->
    <div v-if="isSearch" class="search-box">
      <input
        type="text"
        placeholder="Search options..."
        v-model="keyword"
        @input="onKeywordSearch()"
        class="filter-input"
      />
    </div>

    <!-- Options List -->
    <div class="options-list">
      <!-- Select All Option -->
      <label v-if="selectAll && normalizedList.length > 0" class="option-item">
        <input
          :checked="isAllChecked"
          type="checkbox"
          class="filter-checkbox"
          @change="toggleSelectAll"
        />
        <span>Select All ({{ selectedValues.length }}/{{ normalizedList.length }})</span>
      </label>

      <div v-if="selectAll && normalizedList.length > 0" class="option-divider"></div>

      <!-- Individual Options -->
      <label
        v-for="option in filteredList"
        :key="option.value"
        class="option-item"
      >
        <input
          :checked="isSelected(option.value)"
          type="checkbox"
          class="filter-checkbox"
          @change="toggleOption(option.value)"
        />
        <span>{{ option.label }}</span>
      </label>

      <!-- No Results -->
      <div
        v-if="filteredList.length === 0 && keyword.length > 0"
        class="empty-state"
      >
        No matching options
      </div>

      <!-- Empty State -->
      <div
        v-if="normalizedList.length === 0"
        class="empty-state"
      >
        No options available
      </div>
    </div>

    <!-- Apply Button -->
    <div v-if="selectedValues.length > 0" class="filter-actions">
      <button @click="applySelection" class="btn-apply">
        Apply Filter ({{ selectedValues.length }})
      </button>
    </div>
  </div>
</template>

<style scoped>


.select-filter {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  width: 100%;
  max-width: 400px;
}

.search-box {
  margin-bottom: var(--spacing-md);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}

.filter-input {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  color: var(--color-text);
  font-size: var(--font-size-sm);
  transition: all var(--transition-fast);
}

.filter-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.options-list {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: var(--spacing-md);
  space-y: var(--spacing-sm);
}

.option-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  border-radius: var(--radius-md);
}

.option-item:hover {
  background: var(--color-bg-secondary);
}

.option-item span {
  font-size: var(--font-size-sm);
  color: var(--color-text);
}

.filter-checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: var(--color-primary);
}

.option-divider {
  border-top: 1px solid var(--color-border);
  margin: var(--spacing-sm) 0;
}

.empty-state {
  padding: var(--spacing-md);
  text-align: center;
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-md);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--color-border);
}

.btn-apply {
  padding: var(--spacing-sm) var(--spacing-lg);
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: all var(--transition-fast);
  box-shadow: 0 2px 4px rgba(173, 81, 96, 0.2);
}

.btn-apply:hover {
  box-shadow: 0 4px 8px rgba(173, 81, 96, 0.3);
  transform: translateY(-2px);
}
</style>

<script lang="ts">
import { defineComponent, type PropType } from "vue";

type Option = { label: string; value: string };

export default defineComponent({
  name: "SelectFilter",
  props: {
    initialValues: {
      type: Array as PropType<string[]>,
      default: () => [],
    },
    options: {
      type: Array as PropType<(string | Option)[]>,
      default: () => ["Option 1", "Option 2", "Option 3", "Option 4", "Option 5"],
    },
    isSearch: {
      type: Boolean,
      default: false,
    },
    selectAll: {
      type: Boolean,
      default: false,
    },
  },

  emits: ["apply", "fetch"],

  data() {
    return {
      selectedValues: this.initialValues ? [...this.initialValues] : [],
      keyword: "",
    };
  },

  computed: {
    normalizedList(): Option[] {
      return (this.options as any[]).map((item: any) =>
        typeof item === "string" ? { label: item, value: item } : item
      );
    },

    filteredList(): Option[] {
      if (!this.keyword) return this.normalizedList;
      const q = this.keyword.toLowerCase();
      return this.normalizedList.filter(
        (item) =>
          (item.label || "").toLowerCase().includes(q) ||
          (item.value || "").toLowerCase().includes(q)
      );
    },

    isAllChecked(): boolean {
      return (
        this.selectedValues.length === this.normalizedList.length &&
        this.normalizedList.length > 0
      );
    },
  },

  watch: {
    initialValues(newVal) {
      this.selectedValues = newVal ? [...newVal] : [];
    },
  },

  methods: {
    isSelected(value: string): boolean {
      return this.selectedValues.includes(value);
    },

    toggleOption(value: string) {
      const index = this.selectedValues.indexOf(value);
      if (index > -1) {
        this.selectedValues.splice(index, 1);
      } else {
        this.selectedValues.push(value);
      }
    },

    toggleSelectAll() {
      if (this.isAllChecked) {
        this.selectedValues = [];
      } else {
        this.selectedValues = this.normalizedList.map((i) => i.value);
      }
    },

    onKeywordSearch() {
      // Simple local search - no API calls
    },

    applySelection() {
      this.$emit("apply", this.selectedValues);
    },
  },
});
</script>
