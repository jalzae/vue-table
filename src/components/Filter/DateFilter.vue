<template>
  <div class="date-filter">
    <div class="filter-field">
      <label class="filter-label">
        📅 From Date
      </label>
      <input type="date" v-model="fromDate" class="filter-input" />
    </div>

    <div class="filter-field">
      <label class="filter-label">
        📅 To Date
      </label>
      <input type="date" v-model="toDate" class="filter-input" />
    </div>

    <div class="filter-actions">
      <button @click="applyFilter" class="btn-apply">
        Apply Filter
      </button>
    </div>
  </div>
</template>

<style scoped>


.date-filter {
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
  name: "DateFilter",
  props: {
    initialFromDate: {
      type: String,
      default: "",
    },
    initialToDate: {
      type: String,
      default: "",
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      fromDate: this.initialFromDate,
      toDate: this.initialToDate,
    };
  },
  watch: {
    initialFromDate(newVal) {
      this.fromDate = newVal;
    },
    initialToDate(newVal) {
      this.toDate = newVal;
    },
  },
  methods: {
    applyFilter() {
      this.$emit("apply", {
        fromDate: this.fromDate,
        toDate: this.toDate,
      });
    },
  },
});
</script>
