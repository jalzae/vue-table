<template>
  <div class="filter-amount">
    <div class="amount-controls">
      <!-- Operator Selection -->
      <select v-model="selectedOperator" class="operator-select">
        <option value="equals">Equals</option>
        <option value="gt">Greater than</option>
        <option value="lt">Less than</option>
        <option value="gte">Greater or equal</option>
        <option value="lte">Less or equal</option>
        <option value="between">Between</option>
      </select>

      <!-- Single Amount Input -->
      <template v-if="selectedOperator !== 'between'">
        <input
          v-model.number="amountValue"
          type="number"
          :placeholder="`Enter amount`"
          class="amount-input"
          @input="handleInput"
        />
        <span class="currency-symbol">{{ currencySymbol }}</span>
      </template>

      <!-- Range Amount Input -->
      <template v-else>
        <div class="amount-range">
          <input
            v-model.number="amountValue[0]"
            type="number"
            placeholder="Min"
            class="amount-input"
            @input="handleInput"
          />
          <span class="range-separator">to</span>
          <input
            v-model.number="amountValue[1]"
            type="number"
            placeholder="Max"
            class="amount-input"
            @input="handleInput"
          />
          <span class="currency-symbol">{{ currencySymbol }}</span>
        </div>
      </template>
    </div>

    <button class="btn-apply" @click="applyFilter">Apply Filter</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

export default defineComponent({
  name: 'AmountFilter',
  props: {
    modelValue: {
      type: [Number, Array] as PropType<number | number[]>,
      default: null,
    },
    operator: {
      type: String,
      default: 'equals',
    },
    currencySymbol: {
      type: String,
      default: '$',
    },
  },
  emits: ['apply', 'update:modelValue', 'update:operator'],
  data() {
    return {
      selectedOperator: this.operator,
      amountValue: this.modelValue instanceof Array ? [...this.modelValue] : this.modelValue,
    };
  },
  watch: {
    operator(newVal) {
      this.selectedOperator = newVal;
    },
    modelValue(newVal) {
      this.amountValue = newVal instanceof Array ? [...newVal] : newVal;
    },
  },
  methods: {
    handleInput() {
      this.$emit('update:modelValue', this.amountValue);
    },
    applyFilter() {
      this.$emit('update:operator', this.selectedOperator);
      this.$emit('apply', {
        operator: this.selectedOperator,
        value: this.amountValue,
      });
    },
  },
});
</script>

<style scoped>
.filter-amount {
  padding: var(--spacing-md);
  min-width: 300px;
}

.amount-controls {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.operator-select {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  background-color: var(--color-bg);
  color: var(--color-text);
  cursor: pointer;
}

.operator-select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.amount-input {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  background-color: var(--color-bg);
  color: var(--color-text);
}

.amount-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.currency-symbol {
  font-weight: var(--font-weight-medium);
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.amount-range {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.amount-range .amount-input {
  flex: 1;
}

.range-separator {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  white-space: nowrap;
  padding: 0 var(--spacing-xs);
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
  transition: background-color var(--transition-fast);
}

.btn-apply:hover {
  background-color: var(--color-primary-dark);
}
</style>
