<template>
  <div class="campaign-child-filter">
    <div class="back-button">
      <button @click="goBack" class="btn-back">← Back</button>
    </div>

    <div class="input-group">
      <label class="input-label">Select Field</label>
      <select v-model="selectedField" class="field-select">
        <option value="">-- Choose Field --</option>
        <option
          v-for="f in fields"
          :key="f.value"
          :value="f.value"
        >
          {{ f.label }}
        </option>
      </select>
    </div>

    <div class="input-group">
      <label class="input-label">Condition</label>
      <select v-model="selectedCondition" class="condition-select">
        <option value="exactly">Is exactly</option>
        <option value="contains">Contains</option>
        <option value="starts-with">Starts with</option>
        <option value="ends-with">Ends with</option>
      </select>
    </div>

    <div class="input-group">
      <label class="input-label">Items</label>
      <div class="items-container">
        <label
          v-for="(item, idx) in items"
          :key="idx"
          class="item-checkbox"
        >
          <input
            :checked="isSelected(item)"
            type="checkbox"
            @change="toggleItem(item)"
          />
          <span>{{ item }}</span>
        </label>
      </div>
    </div>

    <div class="actions">
      <button class="btn-remove" @click="removeChild">Remove</button>
      <button class="btn-apply" @click="applyChild">Apply</button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

export default defineComponent({
  name: 'CampaignChild',
  props: {
    field: {
      type: Object as PropType<{ value: string; label: string }>,
      default: () => ({ value: '', label: '' }),
    },
    fields: {
      type: Array as PropType<Array<{ value: string; label: string }>>,
      default: () => [],
    },
    condition: {
      type: Object as PropType<{ value: string; label: string }>,
      default: () => ({ value: 'exactly', label: 'Is exactly' }),
    },
    initialItems: {
      type: Array as PropType<any[]>,
      default: () => [],
    },
    type: {
      type: String,
      default: 'email_campaign',
    },
  },
  emits: ['remove', 'update:condition', 'apply', 'fetch'],
  data() {
    return {
      selectedField: this.field.value || '',
      selectedCondition: this.condition.value || 'exactly',
      selectedItems: [...this.initialItems],
    };
  },
  methods: {
    isSelected(item: any): boolean {
      return this.selectedItems.includes(item);
    },
    toggleItem(item: any) {
      const index = this.selectedItems.indexOf(item);
      if (index > -1) {
        this.selectedItems.splice(index, 1);
      } else {
        this.selectedItems.push(item);
      }
    },
    applyChild() {
      this.$emit('apply', {
        field: this.selectedField,
        condition: {
          value: this.selectedCondition,
          label: this.selectedCondition,
        },
        items: this.selectedItems,
        dropdownOpen: true,
      });
    },
    removeChild() {
      this.$emit('remove');
    },
    goBack() {
      this.$emit('remove');
    },
  },
});
</script>

<style scoped>
.campaign-child-filter {
  padding: var(--spacing-md);
  min-width: 300px;
}

.back-button {
  margin-bottom: var(--spacing-lg);
}

.btn-back {
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.btn-back:hover {
  background-color: var(--color-bg-secondary);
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

.field-select,
.condition-select {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-family: inherit;
  color: var(--color-text);
  background-color: var(--color-bg);
}

.field-select:focus,
.condition-select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.items-container {
  max-height: 250px;
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-sm);
}

.item-checkbox {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm);
  cursor: pointer;
}

.item-checkbox:hover {
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-md);
}

.actions {
  display: flex;
  gap: var(--spacing-sm);
  margin-top: var(--spacing-lg);
}

.btn-apply,
.btn-remove {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: var(--font-weight-medium);
  font-size: var(--font-size-sm);
}

.btn-apply {
  background-color: var(--color-primary);
  color: white;
}

.btn-apply:hover {
  background-color: var(--color-primary-dark);
}

.btn-remove {
  background-color: var(--color-error);
  color: white;
}

.btn-remove:hover {
  background-color: var(--color-error);
  opacity: 0.9;
}
</style>
