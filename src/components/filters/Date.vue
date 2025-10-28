<template>
  <div class="filter-date">
    <div class="input-group">
      <label class="input-label">Days</label>
      <input
        v-model.number="days"
        type="number"
        min="1"
        placeholder="30"
        class="date-input"
      />
    </div>

    <div class="input-group">
      <label class="input-label">Unit</label>
      <select v-model="unit" class="date-select">
        <option value="Day(s)">Days</option>
        <option value="Month(s)">Months</option>
        <option value="Year(s)">Years</option>
      </select>
    </div>

    <button class="btn-apply" @click="applyFilter">Apply</button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'DateFilter',
  props: {
    initialValue: {
      type: Number,
      default: 30,
    },
    initialUnit: {
      type: String,
      default: 'Day(s)',
    },
  },
  emits: ['apply'],
  data() {
    return {
      days: this.initialValue,
      unit: this.initialUnit,
    };
  },
  methods: {
    applyFilter() {
      this.$emit('apply', {
        value: this.days,
        unit: this.unit,
      });
    },
  },
});
</script>

<style scoped>
.filter-date {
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

.date-input,
.date-select {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-family: inherit;
  color: var(--color-text);
  background-color: var(--color-bg);
}

.date-input:focus,
.date-select:focus {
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
