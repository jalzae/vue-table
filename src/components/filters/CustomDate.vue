<template>
  <div class="custom-date-filter">
    <div class="input-group">
      <label class="input-label">Operator</label>
      <select v-model="operator" class="operator-select" @change="updateInputType">
        <option value="is">Is</option>
        <option value="before">Before</option>
        <option value="after">After</option>
        <option value="between">Between</option>
        <option value="today">Today</option>
        <option value="this-week">This week</option>
        <option value="this-month">This month</option>
      </select>
    </div>

    <template v-if="inputType === 'single'">
      <div class="input-group">
        <label class="input-label">Date</label>
        <input
          v-model="singleDate"
          type="date"
          class="date-input"
        />
      </div>
    </template>

    <template v-else-if="inputType === 'range'">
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
    </template>

    <button class="btn-apply" @click="applyFilter">Apply</button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'CustomDate',
  props: {
    modelValue: {
      type: Object,
      default: () => ({}),
    },
  },
  emits: ['apply'],
  data() {
    return {
      operator: this.modelValue.operator || 'is',
      inputType: 'single' as 'single' | 'range' | 'none',
      singleDate: this.modelValue.single || '',
      startDate: this.modelValue.start || '',
      endDate: this.modelValue.end || '',
    };
  },
  methods: {
    updateInputType() {
      if (['today', 'this-week', 'this-month'].includes(this.operator)) {
        this.inputType = 'none';
      } else if (['before', 'after', 'is'].includes(this.operator)) {
        this.inputType = 'single';
      } else if (this.operator === 'between') {
        this.inputType = 'range';
      }
    },
    applyFilter() {
      const value: any = {};

      if (this.inputType === 'single') {
        value.single = this.singleDate;
      } else if (this.inputType === 'range') {
        value.start = this.startDate;
        value.end = this.endDate;
      }

      this.$emit('apply', {
        operator: {
          value: this.operator,
          label: this.getOperatorLabel(),
          input: this.inputType,
        },
        value,
      });
    },
    getOperatorLabel(): string {
      const labels: Record<string, string> = {
        is: 'Is',
        before: 'Before',
        after: 'After',
        between: 'Between',
        today: 'Today',
        'this-week': 'This week',
        'this-month': 'This month',
      };
      return labels[this.operator] || this.operator;
    },
  },
  mounted() {
    this.updateInputType();
  },
});
</script>

<style scoped>
.custom-date-filter {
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

.operator-select,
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

.operator-select:focus,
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
