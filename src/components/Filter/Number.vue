<template>
  <div class="number-filter">
    <div class="filter-field">
      <label class="filter-label">
        # Operator
      </label>
      <select v-model="operator" class="filter-select">
        <option value="equals">Equals (=)</option>
        <option value="gt">Greater than (>)</option>
        <option value="lt">Less than (<)</option>
        <option value="gte">Greater or equal (≥)</option>
        <option value="lte">Less or equal (≤)</option>
      </select>
    </div>

    <div class="filter-field">
      <label class="filter-label">
        Value
      </label>
      <input
        type="number"
        v-model.number="numberValue"
        placeholder="Enter a number"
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


.number-filter {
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

.filter-input,
.filter-select {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  color: var(--color-text);
  font-size: var(--font-size-sm);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.filter-input:focus,
.filter-select:focus {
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
  name: "NumberFilter",
  props: {
    initialOperator: {
      type: String,
      default: "equals",
    },
    initialValue: {
      type: Number,
      default: null,
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      operator: this.initialOperator,
      numberValue: this.initialValue,
    };
  },
  watch: {
    initialOperator(newVal) {
      this.operator = newVal;
    },
    initialValue(newVal) {
      this.numberValue = newVal;
    },
  },
  methods: {
    applyFilter() {
      this.$emit("apply", {
        operator: this.operator,
        value: this.numberValue,
      });
    },
  },
});
</script>
