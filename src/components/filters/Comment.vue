<template>
  <div class="filter-comment">
    <div class="comment-controls">
      <!-- Comment Count Filter -->
      <div class="count-group">
        <label class="label">Comment Count:</label>
        <div class="count-selector">
          <select v-model="countOperator" class="operator-select">
            <option value="equals">Equals</option>
            <option value="gt">Greater than</option>
            <option value="lt">Less than</option>
            <option value="gte">Greater or equal</option>
            <option value="lte">Less or equal</option>
            <option value="between">Between</option>
          </select>

          <template v-if="countOperator !== 'between'">
            <input
              v-model.number="commentCount"
              type="number"
              min="0"
              placeholder="0"
              class="count-input"
            />
          </template>

          <template v-else>
            <div class="count-range">
              <input
                v-model.number="commentCount[0]"
                type="number"
                placeholder="Min"
                class="count-input"
                min="0"
              />
              <span class="separator">to</span>
              <input
                v-model.number="commentCount[1]"
                type="number"
                placeholder="Max"
                class="count-input"
                min="0"
              />
            </div>
          </template>
        </div>
      </div>

      <!-- Comment Text Search (Optional) -->
      <div class="text-group">
        <label class="label">Search in Comments (Optional):</label>
        <input
          v-model="commentText"
          type="text"
          placeholder="Search text..."
          class="text-input"
        />
      </div>

      <!-- Comment Status -->
      <div class="status-group">
        <label class="label">Comment Status:</label>
        <div class="status-options">
          <label class="status-option">
            <input
              v-model="commentStatus"
              type="radio"
              value="all"
              class="radio-input"
            />
            <span>All Comments</span>
          </label>
          <label class="status-option">
            <input
              v-model="commentStatus"
              type="radio"
              value="approved"
              class="radio-input"
            />
            <span>Approved Only</span>
          </label>
          <label class="status-option">
            <input
              v-model="commentStatus"
              type="radio"
              value="pending"
              class="radio-input"
            />
            <span>Pending Only</span>
          </label>
        </div>
      </div>
    </div>

    <button class="btn-apply" @click="applyFilter">Apply Filter</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

interface CommentFilterValue {
  countOperator: string;
  count: number | number[];
  text?: string;
  status: string;
}

export default defineComponent({
  name: 'CommentFilter',
  props: {
    modelValue: {
      type: Object as PropType<CommentFilterValue>,
      default: () => ({
        countOperator: 'gte',
        count: 0,
        status: 'all',
      }),
    },
  },
  emits: ['apply', 'update:modelValue'],
  data() {
    return {
      countOperator: this.modelValue?.countOperator || 'gte',
      commentCount: this.modelValue?.count || 0,
      commentText: this.modelValue?.text || '',
      commentStatus: this.modelValue?.status || 'all',
    };
  },
  watch: {
    modelValue(newVal) {
      if (newVal) {
        this.countOperator = newVal.countOperator || 'gte';
        this.commentCount = newVal.count || 0;
        this.commentText = newVal.text || '';
        this.commentStatus = newVal.status || 'all';
      }
    },
  },
  methods: {
    applyFilter() {
      const filterValue: CommentFilterValue = {
        countOperator: this.countOperator,
        count: this.commentCount,
        status: this.commentStatus,
      };
      if (this.commentText) {
        filterValue.text = this.commentText;
      }
      this.$emit('update:modelValue', filterValue);
      this.$emit('apply', filterValue);
    },
  },
});
</script>

<style scoped>
.filter-comment {
  padding: var(--spacing-md);
  min-width: 320px;
}

.comment-controls {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  margin-bottom: var(--spacing-md);
  color: var(--color-text);
}

.count-group,
.text-group,
.status-group {
  display: flex;
  flex-direction: column;
}

.count-selector {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

.operator-select {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  background-color: var(--color-bg);
  color: var(--color-text);
  cursor: pointer;
  min-width: 140px;
}

.operator-select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.count-input {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  background-color: var(--color-bg);
  color: var(--color-text);
  min-width: 100px;
}

.count-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.count-range {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  width: 100%;
}

.count-range .count-input {
  flex: 1;
}

.separator {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  white-space: nowrap;
  padding: 0 var(--spacing-xs);
}

.text-input {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  background-color: var(--color-bg);
  color: var(--color-text);
}

.text-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.status-options {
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
  font-size: var(--font-size-sm);
}

.status-option:hover {
  background-color: var(--color-bg-secondary);
  border-color: var(--color-primary);
}

.radio-input {
  cursor: pointer;
  width: 18px;
  height: 18px;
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
