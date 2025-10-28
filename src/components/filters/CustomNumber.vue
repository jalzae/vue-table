<template>
  <div class="custom-number-filter">
    <div class="input-group">
      <label class="input-label">Operator</label>
      <select v-model="operator" class="operator-select">
        <option value="eq">Equal to</option>
        <option value="gt">Greater than</option>
        <option value="gte">Greater or equal</option>
        <option value="lt">Less than</option>
        <option value="lte">Less or equal</option>
        <option value="ne">Not equal</option>
      </select>
    </div>

    <div class="input-group">
      <label class="input-label">Value</label>
      <input
        v-model.number="numberValue"
        type="number"
        placeholder="Enter number"
        class="number-input"
      />
    </div>

    <button class="btn-apply" @click="applyFilter">Apply</button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'CustomNumber',
  props: {
    modelValue: {
      type: Object,
      default: () => ({
        operator: 'eq',
        value: null,
      }),
    },
  },
  emits: ['apply'],
  data() {
    return {
      operator: this.modelValue.operator || 'eq',
      numberValue: this.modelValue.value || null,
    };
  },
  methods: {
    applyFilter() {
      this.$emit('apply', {
        operator: {
          value: this.operator,
          label: this.getOperatorLabel(),
        },
        value: this.numberValue,
      });
    },
    getOperatorLabel(): string {
      const labels: Record<string, string> = {
        eq: 'Equal to',
        gt: 'Greater than',
        gte: 'Greater or equal',
        lt: 'Less than',
        lte: 'Less or equal',
        ne: 'Not equal',
      };
      return labels[this.operator] || this.operator;
    },
  },
});
</script>

<style scoped>
.custom-number-filter {
  padding: var(--spacing-md);
  min-width: 250px;
}

.input-group {
  margin-bottom: var(--spacing-lg);
}

.input-label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  margin-bottom: var(--spacing-sm);
  color: var(--color-text-secondary);
}

.operator-select,
.number-input {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-family: inherit;
  color: var(--color-text);
  background-color: var(--color-bg);
}

.operator-select:focus,
.number-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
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
