<template>
  <div class="toggle-filter">
    <div class="filter-field">
      <label class="filter-label">
        ◆ Status Selection
      </label>
      <div class="radio-group">
        <label class="radio-item">
          <input
            v-model="toggleValue"
            type="radio"
            value="true"
            class="filter-radio"
          />
          <span>✓ Enabled</span>
        </label>
        <label class="radio-item">
          <input
            v-model="toggleValue"
            type="radio"
            value="false"
            class="filter-radio"
          />
          <span>✗ Disabled</span>
        </label>
        <label class="radio-item">
          <input
            v-model="toggleValue"
            type="radio"
            value="any"
            class="filter-radio"
          />
          <span>◆ Any / All</span>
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


.toggle-filter {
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
  name: "ToggleFilter",
  props: {
    initialValue: {
      type: [String, Boolean],
      default: "any",
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      toggleValue: String(this.initialValue),
    };
  },
  watch: {
    initialValue(newVal) {
      this.toggleValue = String(newVal);
    },
  },
  methods: {
    applyFilter() {
      let result: any = this.toggleValue;
      if (this.toggleValue === "true") {
        result = true;
      } else if (this.toggleValue === "false") {
        result = false;
      }
      this.$emit("apply", result);
    },
  },
});
</script>
