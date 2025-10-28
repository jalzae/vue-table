<template>
  <div class="filter-day">
    <div class="day-selector">
      <label class="day-label">Select Days of Week:</label>
      <div class="days-grid">
        <label
          v-for="(day, idx) in days"
          :key="idx"
          class="day-option"
        >
          <input
            :checked="isSelected(day)"
            type="checkbox"
            class="day-checkbox"
            @change="toggleDay(day)"
          />
          <span class="day-name">{{ day }}</span>
        </label>
      </div>
    </div>

    <button class="btn-apply" @click="applyFilter">Apply Filter</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

export default defineComponent({
  name: 'DayFilter',
  props: {
    modelValue: {
      type: Array as PropType<string[]>,
      default: () => [],
    },
  },
  emits: ['apply', 'update:modelValue'],
  data() {
    return {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      selectedDays: [...(this.modelValue || [])],
    };
  },
  watch: {
    modelValue(newVal) {
      this.selectedDays = [...(newVal || [])];
    },
  },
  methods: {
    isSelected(day: string): boolean {
      return this.selectedDays.includes(day);
    },
    toggleDay(day: string) {
      const index = this.selectedDays.indexOf(day);
      if (index > -1) {
        this.selectedDays.splice(index, 1);
      } else {
        this.selectedDays.push(day);
      }
      this.$emit('update:modelValue', this.selectedDays);
    },
    applyFilter() {
      this.$emit('apply', this.selectedDays);
    },
  },
});
</script>

<style scoped>
.filter-day {
  padding: var(--spacing-md);
  min-width: 280px;
}

.day-selector {
  margin-bottom: var(--spacing-lg);
}

.day-label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  margin-bottom: var(--spacing-md);
  color: var(--color-text);
}

.days-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
}

.day-option {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.day-option:hover {
  background-color: var(--color-bg-secondary);
  border-color: var(--color-primary);
}

.day-checkbox {
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.day-name {
  font-size: var(--font-size-sm);
  color: var(--color-text);
  user-select: none;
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
