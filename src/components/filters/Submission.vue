<template>
  <div class="filter-submission">
    <div class="submission-controls">
      <label class="label">Submission Status:</label>
      <div class="status-list">
        <label
          v-for="status in submissionStatuses"
          :key="status"
          class="status-option"
        >
          <input
            :checked="isSelected(status)"
            type="checkbox"
            class="checkbox-input"
            @change="toggleStatus(status)"
          />
          <span class="status-badge" :class="`status-${status.toLowerCase().replace(' ', '-')}`">
            {{ status }}
          </span>
        </label>
      </div>
    </div>

    <!-- Date Range for Submissions (Optional) -->
    <div class="date-range-group">
      <label class="label">Submission Date Range (Optional):</label>
      <div class="date-inputs">
        <input
          v-model="fromDate"
          type="date"
          class="date-input"
          placeholder="From"
        />
        <span class="separator">to</span>
        <input
          v-model="toDate"
          type="date"
          class="date-input"
          placeholder="To"
        />
      </div>
    </div>

    <button class="btn-apply" @click="applyFilter">Apply Filter</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

interface SubmissionFilterValue {
  statuses: string[];
  fromDate?: string;
  toDate?: string;
}

export default defineComponent({
  name: 'SubmissionFilter',
  props: {
    modelValue: {
      type: Object as PropType<SubmissionFilterValue>,
      default: () => ({ statuses: [] }),
    },
    statuses: {
      type: Array as PropType<string[]>,
      default: () => ['Pending', 'Approved', 'Rejected', 'In Review'],
    },
  },
  emits: ['apply', 'update:modelValue'],
  data() {
    return {
      selectedStatuses: [...(this.modelValue?.statuses || [])],
      fromDate: this.modelValue?.fromDate || '',
      toDate: this.modelValue?.toDate || '',
      submissionStatuses: this.statuses,
    };
  },
  watch: {
    modelValue(newVal) {
      if (newVal) {
        this.selectedStatuses = [...(newVal.statuses || [])];
        this.fromDate = newVal.fromDate || '';
        this.toDate = newVal.toDate || '';
      }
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
      const filterValue: SubmissionFilterValue = {
        statuses: this.selectedStatuses,
      };
      if (this.fromDate) {
        filterValue.fromDate = this.fromDate;
      }
      if (this.toDate) {
        filterValue.toDate = this.toDate;
      }
      this.$emit('update:modelValue', filterValue);
      this.$emit('apply', filterValue);
    },
  },
});
</script>

<style scoped>
.filter-submission {
  padding: var(--spacing-md);
  min-width: 300px;
}

.submission-controls {
  margin-bottom: var(--spacing-lg);
}

.date-range-group {
  margin-bottom: var(--spacing-lg);
}

.label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  margin-bottom: var(--spacing-md);
  color: var(--color-text);
}

.status-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.status-option {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.status-option:hover {
  background-color: var(--color-bg-secondary);
  border-color: var(--color-primary);
}

.checkbox-input {
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-pending {
  background-color: #fff3e0;
  color: #e65100;
}

.status-approved {
  background-color: #e8f5e9;
  color: #388e3c;
}

.status-rejected {
  background-color: #ffebee;
  color: #c2185b;
}

.status-in-review {
  background-color: #e3f2fd;
  color: #1976d2;
}

.date-inputs {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.date-input {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  background-color: var(--color-bg);
  color: var(--color-text);
}

.date-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.separator {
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
