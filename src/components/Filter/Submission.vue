<template>
  <div class="submission-filter">
    <div class="filter-field">
      <label class="filter-label">📨 Submission Status</label>
      <div class="status-list">
        <label
          v-for="st in submissionStatuses"
          :key="st"
          class="status-item"
        >
          <input
            :checked="isSelected(st)"
            type="checkbox"
            class="filter-checkbox"
            @change="toggleStatus(st)"
          />
          <span>{{ st }}</span>
        </label>
      </div>
    </div>

    <div class="filter-field">
      <label class="filter-label">Date Range (Optional)</label>
      <div class="date-range">
        <input
          type="date"
          v-model="fromDate"
          class="filter-input"
        />
        <input
          type="date"
          v-model="toDate"
          class="filter-input"
        />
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

.submission-filter {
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

.status-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.status-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  border-radius: var(--radius-md);
}

.status-item:hover {
  background: var(--color-bg-secondary);
}

.status-item span {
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

.date-range {
  display: flex;
  gap: var(--spacing-md);
}

.filter-input {
  flex: 1;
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
  name: "SubmissionFilter",
  props: {
    initialStatuses: {
      type: Array as () => string[],
      default: () => [],
    },
    initialFromDate: {
      type: String,
      default: "",
    },
    initialToDate: {
      type: String,
      default: "",
    },
    statuses: {
      type: Array as () => string[],
      default: () => ["Pending", "Approved", "Rejected", "In Review"],
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      selectedStatuses: this.initialStatuses ? [...this.initialStatuses] : [],
      fromDate: this.initialFromDate,
      toDate: this.initialToDate,
      submissionStatuses: this.statuses,
    };
  },
  watch: {
    initialStatuses(newVal) {
      if (Array.isArray(newVal)) {
        this.selectedStatuses = [...newVal];
      }
    },
    initialFromDate(newVal) {
      this.fromDate = newVal;
    },
    initialToDate(newVal) {
      this.toDate = newVal;
    },
  },
  methods: {
    isSelected(status: string): boolean {
      return this.selectedStatuses.includes(status);
    },
    toggleStatus(status: string) {
      const index = this.selectedStatuses.indexOf(status);
      if (index > -1) {
        this.selectedStatuses.splice(index, 1);
      } else {
        this.selectedStatuses.push(status);
      }
    },
    applyFilter() {
      const result = {
        statuses: this.selectedStatuses,
      } as any;

      if (this.fromDate) {
        result.fromDate = this.fromDate;
      }
      if (this.toDate) {
        result.toDate = this.toDate;
      }

      this.$emit("apply", result);
    },
  },
});
</script>
