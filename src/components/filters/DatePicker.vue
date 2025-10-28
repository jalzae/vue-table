<template>
  <div class="date-picker">
    <div class="input-group">
      <label class="input-label">Start Date</label>
      <input
        v-model="startDate"
        type="date"
        class="date-input"
      />
    </div>

    <div class="input-group">
      <label class="input-label">End Date</label>
      <input
        v-model="endDate"
        type="date"
        class="date-input"
      />
    </div>

    <button class="btn-apply" @click="applyFilter">Apply</button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'DatePicker',
  props: {
    initialStartDate: {
      type: String,
      default: '',
    },
    initialEndDate: {
      type: String,
      default: '',
    },
  },
  emits: ['apply'],
  data() {
    return {
      startDate: this.initialStartDate,
      endDate: this.initialEndDate,
    };
  },
  methods: {
    applyFilter() {
      this.$emit('apply', {
        startDateFormat: this.startDate,
        endDateFormat: this.endDate,
      });
    },
  },
});
</script>

<style scoped>
.date-picker {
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

.date-input {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-family: inherit;
  color: var(--color-text);
  background-color: var(--color-bg);
}

.date-input:focus {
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
