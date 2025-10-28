<template>
  <label :class="switchClass">
    <input
      :checked="modelValue"
      type="checkbox"
      class="switch-input"
      @change="handleChange"
    />
    <span class="switch-slider" />
  </label>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'SwitchFilter',
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  computed: {
    switchClass(): string {
      return `switch-wrapper ${this.disabled ? 'switch-disabled' : ''}`;
    },
  },
  methods: {
    handleChange(event: Event) {
      const input = event.target as HTMLInputElement;
      this.$emit('update:modelValue', input.checked);
    },
  },
});
</script>

<style scoped>
.switch-wrapper {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  position: relative;
  width: 44px;
  height: 24px;
}

.switch-wrapper.switch-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.switch-input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  width: 100%;
  height: 100%;
  margin: 0;
}

.switch-slider {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--color-border-dark);
  border-radius: 34px;
  transition: background-color var(--transition-fast);
}

.switch-slider::after {
  content: '';
  position: absolute;
  width: 20px;
  height: 20px;
  left: 2px;
  bottom: 2px;
  background-color: white;
  border-radius: 50%;
  transition: transform var(--transition-fast);
}

.switch-input:checked + .switch-slider {
  background-color: var(--color-primary);
}

.switch-input:checked + .switch-slider::after {
  transform: translateX(20px);
}

.switch-input:focus + .switch-slider {
  box-shadow: 0 0 0 3px rgba(173, 81, 96, 0.1);
}
</style>
