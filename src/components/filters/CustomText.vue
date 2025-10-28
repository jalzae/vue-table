<template>
  <div class="custom-text-filter">
    <div v-if="isSearch" class="search-container">
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="searchPlaceholder"
        class="search-input"
      />
    </div>

    <div class="items-container">
      <label
        v-for="(item, idx) in filteredItems"
        :key="idx"
        class="item-checkbox"
      >
        <input
          :checked="isSelected(item)"
          type="checkbox"
          @change="toggleItem(item)"
        />
        <span>{{ item }}</span>
      </label>
    </div>

    <button class="btn-apply" @click="applyFilter">Apply</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

export default defineComponent({
  name: 'CustomText',
  props: {
    modelValue: {
      type: [Array, String] as PropType<any[] | string>,
      default: () => [],
    },
    list: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
    column: {
      type: String,
      default: '',
    },
    isSearch: {
      type: Boolean,
      default: true,
    },
    searchPlaceholder: {
      type: String,
      default: 'Search...',
    },
  },
  emits: ['apply', 'fetch'],
  data() {
    return {
      selectedItems: Array.isArray(this.modelValue) ? [...this.modelValue] : [this.modelValue],
      searchQuery: '',
    };
  },
  computed: {
    filteredItems(): any[] {
      if (!this.searchQuery) return this.list;

      const query = this.searchQuery.toLowerCase();
      return this.list.filter((item) =>
        String(item).toLowerCase().includes(query)
      );
    },
  },
  methods: {
    isSelected(item: any): boolean {
      return this.selectedItems.includes(item);
    },
    toggleItem(item: any) {
      const index = this.selectedItems.indexOf(item);
      if (index > -1) {
        this.selectedItems.splice(index, 1);
      } else {
        this.selectedItems.push(item);
      }
    },
    applyFilter() {
      this.$emit('apply', this.selectedItems);
    },
  },
});
</script>

<style scoped>
.custom-text-filter {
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

.search-input:focus {
  outline: none;
  border-color: var(--color-primary);
}

.items-container {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: var(--spacing-md);
}

.item-checkbox {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm);
  cursor: pointer;
}

.item-checkbox:hover {
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-md);
}

.btn-apply {
  width: 100%;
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
