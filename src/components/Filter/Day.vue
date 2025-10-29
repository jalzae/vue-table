<template>
  <div class="day-filter">
    <div class="filter-field">
      <label class="filter-label">📅 Select Days</label>
      <div class="days-grid">
        <label v-for="day in days" :key="day" class="day-item">
          <input
            :checked="isSelected(day)"
            type="checkbox"
            class="filter-checkbox"
            @change="toggleDay(day)"
          />
          <span>{{ day }}</span>
        </label>
      </div>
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

.day-filter {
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
  margin-bottom: var(--spacing-md);
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-sm);
}

.day-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  border-radius: var(--radius-md);
}

.day-item:hover {
  background: var(--color-bg-secondary);
}

.day-item span {
  font-size: var(--font-size-sm);
  color: var(--color-text);
  font-weight: var(--font-weight-medium);
}

.filter-checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: var(--color-primary);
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
  name: "DayFilter",
  props: {
    initialDays: {
      type: Array as () => string[],
      default: () => [],
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      selectedDays: this.initialDays ? [...this.initialDays] : [],
    };
  },
  watch: {
    initialDays(newVal) {
      if (Array.isArray(newVal)) {
        this.selectedDays = [...newVal];
      }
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
    },
    applyFilter() {
      this.$emit("apply", this.selectedDays);
    },
  },
});
</script>
