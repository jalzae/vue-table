<template>
  <div class="filter-custom">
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
        v-for="(item, idx) in filteredList"
        :key="idx"
        class="item-checkbox"
      >
        <input
          :checked="isSelected(item)"
          type="checkbox"
          @change="toggleItem(item)"
        />
        <span>{{ item.label || item }}</span>
      </label>
    </div>

    <div class="actions">
      <button class="btn-apply" @click="applySelection">Apply</button>
      <button class="btn-change" @click="changeType">Change Type</button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

export default defineComponent({
  name: 'FilterCustom',
  props: {
    list: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
    isSearch: {
      type: Boolean,
      default: true,
    },
    searchPlaceholder: {
      type: String,
      default: 'Search...',
    },
    modelValue: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
  },
  emits: ['apply', 'changeType'],
  data() {
    return {
      selectedItems: [...this.modelValue],
      searchQuery: '',
    };
  },
  computed: {
    filteredList(): any[] {
      if (!this.searchQuery) return this.list;

      const query = this.searchQuery.toLowerCase();
      return this.list.filter((item) => {
        const text = item.label || item;
        return String(text).toLowerCase().includes(query);
      });
    },
  },
  methods: {
    isSelected(item: any): boolean {
      return this.selectedItems.some(
        (selected) =>
          selected.value === item.value || selected === item
      );
    },
    toggleItem(item: any) {
      const index = this.selectedItems.findIndex(
        (selected) =>
          selected.value === item.value || selected === item
      );

      if (index > -1) {
        this.selectedItems.splice(index, 1);
      } else {
        this.selectedItems.push(item);
      }
    },
    applySelection() {
      this.$emit('apply', this.selectedItems);
    },
    changeType() {
      this.$emit('changeType');
    },
  },
});
</script>

<style scoped>
.filter-custom {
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
  font-size: var(--font-size-sm);
}

.btn-apply:hover {
  background-color: var(--color-primary-dark);
}

.btn-change {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-bg-secondary);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: var(--font-weight-medium);
  font-size: var(--font-size-sm);
}

.btn-change:hover {
  background-color: var(--color-bg-tertiary);
}
</style>
