<template>
  <div class="filter-label">
    <div class="items-container">
      <label
        v-for="(item, idx) in list"
        :key="idx"
        class="item-radio"
      >
        <input
          :checked="item.value === selectedValue"
          type="radio"
          :value="item.value"
          @change="selectItem(item.value)"
        />
        <span>{{ item.label }}</span>
      </label>
    </div>

    <button class="btn-apply" @click="applyFilter">Apply</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

export default defineComponent({
  name: 'FilterLabel',
  props: {
    list: {
      type: Array as PropType<Array<{ label: string; value: any }>>,
      default: () => [],
    },
    modelValue: {
      type: [String, Number],
      default: null,
    },
  },
  emits: ['apply'],
  data() {
    return {
      selectedValue: this.modelValue,
    };
  },
  methods: {
    selectItem(value: any) {
      this.selectedValue = value;
    },
    applyFilter() {
      this.$emit('apply', this.selectedValue);
    },
  },
});
</script>

<style scoped>
.filter-label {
  padding: var(--spacing-md);
  min-width: 200px;
}

.items-container {
  margin-bottom: var(--spacing-md);
}

.item-radio {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm);
  cursor: pointer;
}

.item-radio:hover {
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
