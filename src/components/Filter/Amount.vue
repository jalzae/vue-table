<template>
  <div class="amount-filter">
    <div class="filter-field">
      <label class="filter-label">💰 Minimum Amount</label>
      <input
        type="number"
        v-model.number="minAmount"
        placeholder="Enter minimum amount"
        class="filter-input"
      />
    </div>

    <div class="filter-field">
      <label class="filter-label">💰 Maximum Amount</label>
      <input
        type="number"
        v-model.number="maxAmount"
        placeholder="Enter maximum amount"
        class="filter-input"
      />
    </div>

    <div class="filter-actions">
      <button @click="applyFilter" class="btn-apply">
        Apply Filter
      </button>
    </div>
  </div>
</template>

<style scoped>
@import '../../styles/variables.css';

.amount-filter {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  width: 100%;
  max-width: 400px;
}

.filter-field {
  margin-bottom: var(--spacing-md);
}

.filter-label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  margin-bottom: var(--spacing-sm);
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
import { defineComponent } from "vue";

export default defineComponent({
  name: "AmountFilter",
  props: {
    initialMinAmount: {
      type: Number,
      default: null,
    },
    initialMaxAmount: {
      type: Number,
      default: null,
    },
    currencySymbol: {
      type: String,
      default: "€",
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      minAmount: this.initialMinAmount,
      maxAmount: this.initialMaxAmount,
    };
  },
  watch: {
    initialMinAmount(newVal) {
      this.minAmount = newVal;
    },
    initialMaxAmount(newVal) {
      this.maxAmount = newVal;
    },
  },
  methods: {
    applyFilter() {
      this.$emit("apply", {
        min: this.minAmount,
        max: this.maxAmount,
      });
    },
  },
});
</script>
