<template>
  <div class="comment-filter">
    <div class="filter-field">
      <label class="filter-label">💬 Comment Count</label>
      <div class="count-control">
        <select v-model="countOperator" class="filter-select">
          <option value="equals">Equals</option>
          <option value="gt">Greater than</option>
          <option value="lt">Less than</option>
          <option value="gte">Greater or equal</option>
          <option value="lte">Less or equal</option>
          <option value="between">Between</option>
        </select>

        <input
          v-if="countOperator !== 'between'"
          type="number"
          v-model.number="commentCount"
          min="0"
          placeholder="0"
          class="filter-input"
        />

        <template v-else>
          <input
            type="number"
            v-model.number="commentCountMin"
            min="0"
            placeholder="Min"
            class="filter-input"
          />
          <input
            type="number"
            v-model.number="commentCountMax"
            min="0"
            placeholder="Max"
            class="filter-input"
          />
        </template>
      </div>
    </div>

    <div class="filter-field">
      <label class="filter-label">Search Text (Optional)</label>
      <input
        type="text"
        v-model="commentText"
        placeholder="Search in comments..."
        class="filter-input"
      />
    </div>

    <div class="filter-field">
      <label class="filter-label">Comment Status</label>
      <div class="radio-group">
        <label class="radio-item">
          <input
            v-model="commentStatus"
            type="radio"
            value="all"
            class="filter-radio"
          />
          <span>All Comments</span>
        </label>
        <label class="radio-item">
          <input
            v-model="commentStatus"
            type="radio"
            value="approved"
            class="filter-radio"
          />
          <span>Approved Only</span>
        </label>
        <label class="radio-item">
          <input
            v-model="commentStatus"
            type="radio"
            value="pending"
            class="filter-radio"
          />
          <span>Pending Only</span>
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

.comment-filter {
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

.count-control {
  display: flex;
  gap: var(--spacing-sm);
}

.filter-select,
.filter-input {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  color: var(--color-text);
  font-size: var(--font-size-sm);
  transition: all var(--transition-fast);
}

.filter-select {
  flex: 0 0 auto;
  cursor: pointer;
}

.filter-input {
  flex: 1;
}

.filter-select:focus,
.filter-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.radio-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  border-radius: var(--radius-md);
}

.radio-item:hover {
  background: var(--color-bg-secondary);
}

.radio-item span {
  font-size: var(--font-size-sm);
  color: var(--color-text);
  font-weight: var(--font-weight-medium);
}

.filter-radio {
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
  name: "CommentFilter",
  props: {
    initialCountOperator: {
      type: String,
      default: "gte",
    },
    initialCount: {
      type: Number,
      default: 0,
    },
    initialText: {
      type: String,
      default: "",
    },
    initialStatus: {
      type: String,
      default: "all",
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      countOperator: this.initialCountOperator,
      commentCount: this.initialCount,
      commentCountMin: 0,
      commentCountMax: 0,
      commentText: this.initialText,
      commentStatus: this.initialStatus,
    };
  },
  watch: {
    initialCountOperator(newVal) {
      this.countOperator = newVal;
    },
    initialCount(newVal) {
      this.commentCount = newVal;
    },
    initialText(newVal) {
      this.commentText = newVal;
    },
    initialStatus(newVal) {
      this.commentStatus = newVal;
    },
  },
  methods: {
    applyFilter() {
      const result = {
        countOperator: this.countOperator,
        count: this.countOperator === "between"
          ? { min: this.commentCountMin, max: this.commentCountMax }
          : this.commentCount,
        status: this.commentStatus,
      } as any;

      if (this.commentText) {
        result.text = this.commentText;
      }

      this.$emit("apply", result);
    },
  },
});
</script>
