<template>
  <div class="filter-currency">
    <div class="input-group">
      <label class="input-label">Minimum</label>
      <div class="input-wrapper">
        <span v-if="currencySymbol" class="currency-symbol">
          {{ currencySymbol }}
        </span>
        <input
          v-model.number="minAmount"
          type="number"
          placeholder="0"
          class="amount-input"
        />
      </div>
    </div>

    <div class="input-group">
      <label class="input-label">Maximum</label>
      <div class="input-wrapper">
        <span v-if="currencySymbol" class="currency-symbol">
          {{ currencySymbol }}
        </span>
        <input
          v-model.number="maxAmount"
          type="number"
          placeholder="0"
          class="amount-input"
        />
      </div>
    </div>

    <button class="btn-apply" @click="applyFilter">Apply</button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'CurrencyFilter',
  props: {
    currencySymbol: {
      type: String,
      default: '€',
    },
    column: {
      type: String,
      default: '',
    },
    initialMinAmount: {
      type: Number,
      default: null,
    },
    initialMaxAmount: {
      type: Number,
      default: null,
    },
  },
  emits: ['apply'],
  data() {
    return {
      minAmount: this.initialMinAmount,
      maxAmount: this.initialMaxAmount,
    };
  },
  methods: {
    applyFilter() {
      this.$emit('apply', {
        min: this.minAmount,
        max: this.maxAmount,
      });
    },
  },
});
</script>

<style scoped>
.filter-currency {
  padding: var(--spacing-md);
  min-width: 280px;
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

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.currency-symbol {
  position: absolute;
  left: var(--spacing-md);
  color: var(--color-text-secondary);
  pointer-events: none;
}

.amount-input {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  padding-left: calc(var(--spacing-md) * 2 + 12px);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
}

.amount-input:focus {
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
