<template>
  <label :class="toggleClass">
    <input
      :checked="modelValue"
      type="checkbox"
      class="toggle-input"
      @change="handleChange"
    />
    <span class="toggle-slider" />
  </label>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'Toggle',
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    size: {
      type: String as () => 'sm' | 'md' | 'lg',
      default: 'md',
    },
    color: {
      type: String,
      default: 'primary',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  computed: {
    toggleClass(): string {
      const base = 'toggle-wrapper';
      const size =
        this.size === 'sm'
          ? 'toggle-sm'
          : this.size === 'lg'
            ? 'toggle-lg'
            : 'toggle-md';
      const disabled = this.disabled ? 'toggle-disabled' : '';
      return `${base} ${size} ${disabled}`;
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
.toggle-wrapper {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  position: relative;
}

.toggle-wrapper.toggle-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toggle-input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  width: 100%;
  height: 100%;
  margin: 0;
}

/* Medium (default) */
.toggle-md {
  width: 44px;
  height: 24px;
}

.toggle-md .toggle-slider {
  width: 44px;
  height: 24px;
}

.toggle-md .toggle-input:checked + .toggle-slider::after {
  transform: translateX(20px);
}

/* Small */
.toggle-sm {
  width: 36px;
  height: 20px;
}

.toggle-sm .toggle-slider {
  width: 36px;
  height: 20px;
}

.toggle-sm .toggle-input:checked + .toggle-slider::after {
  transform: translateX(16px);
}

/* Large */
.toggle-lg {
  width: 52px;
  height: 28px;
}

.toggle-lg .toggle-slider {
  width: 52px;
  height: 28px;
}

.toggle-lg .toggle-input:checked + .toggle-slider::after {
  transform: translateX(24px);
}

/* Slider styling */
.toggle-slider {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--color-border-dark);
  border-radius: 34px;
  transition: background-color var(--transition-fast);
}

.toggle-slider::after {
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

.toggle-md .toggle-slider::after {
  width: 20px;
  height: 20px;
}

.toggle-sm .toggle-slider::after {
  width: 16px;
  height: 16px;
}

.toggle-lg .toggle-slider::after {
  width: 24px;
  height: 24px;
}

/* Checked state */
.toggle-input:checked + .toggle-slider {
  background-color: var(--color-primary);
}

/* Focus state */
.toggle-input:focus + .toggle-slider {
  box-shadow: 0 0 0 3px rgba(173, 81, 96, 0.1);
}

/* Disabled state */
.toggle-wrapper.toggle-disabled .toggle-input:disabled + .toggle-slider {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
