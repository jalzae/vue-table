<template>
  <div class="filter-select">
    <div v-if="isSearch" class="search-container">
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="searchPlaceholder"
        class="search-input"
      />
    </div>

    <div class="options-container">
      <label
        v-for="(option, idx) in filteredList"
        :key="idx"
        class="option-label"
      >
        <input
          :checked="isSelected(option)"
          type="checkbox"
          class="option-input"
          @change="toggleOption(option)"
        />
        <span>{{ option }}</span>
      </label>
    </div>

    <div class="actions">
      <button class="btn-apply" @click="applySelection">Apply</button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

export default defineComponent({
  name: 'FilterSelect',
  props: {
    modelValue: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
    list: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
    isSearch: {
      type: Boolean,
      default: false,
    },
    searchPlaceholder: {
      type: String,
      default: 'Search...',
    },
    column: {
      type: String,
      default: '',
    },
  },
  emits: ['apply', 'fetch'],
  data() {
    return {
      selectedOptions: [...this.modelValue],
      searchQuery: '',
    };
  },
  computed: {
    filteredList(): any[] {
      if (!this.searchQuery) return this.list;

      const query = this.searchQuery.toLowerCase();
      return this.list.filter((item) =>
        String(item).toLowerCase().includes(query)
      );
    },
  },
  methods: {
    isSelected(option: any): boolean {
      return this.selectedOptions.includes(option);
    },
    toggleOption(option: any) {
      const index = this.selectedOptions.indexOf(option);
      if (index > -1) {
        this.selectedOptions.splice(index, 1);
      } else {
        this.selectedOptions.push(option);
      }
    },
    applySelection() {
      this.$emit('apply', this.selectedOptions);
    },
  },
});
</script>

<style scoped>
.filter-select {
  padding: var(--spacing-md);
  min-width: 250px;
}

.search-container {
  margin-bottom: var(--spacing-md);
}

.search-input {
  width: 100%;
  padding: var(--spacing-sm);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
}

.options-container {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: var(--spacing-md);
}

.option-label {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm);
  cursor: pointer;
}

.option-label:hover {
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-md);
}

.option-input {
  cursor: pointer;
}

.actions {
  display: flex;
  gap: var(--spacing-sm);
}

.btn-apply {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: var(--font-weight-medium);
}

.btn-apply:hover {
  background-color: var(--color-primary-dark);
}
</style>
