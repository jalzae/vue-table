<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="[buttonClass, customClass]"
    @click="handleClick"
  >
    <slot />
  </button>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'success'
  | 'warning'
  | 'info'
  | 'ghost'
  | 'cancel';

export default defineComponent({
  name: 'Button',
  props: {
    type: {
      type: String as () => 'button' | 'submit' | 'reset',
      default: 'button',
    },
    variant: {
      type: String as () => ButtonVariant,
      default: 'primary',
    },
    size: {
      type: String as () => 'sm' | 'md' | 'lg',
      default: 'md',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    fullWidth: {
      type: Boolean,
      default: false,
    },
    loading: {
      type: Boolean,
      default: false,
    },
    class: {
      type: String,
      default: '',
    },
  },
  emits: ['click'],
  computed: {
    buttonClass(): string {
      const base =
        'inline-flex items-center justify-center font-medium transition-colors duration-200 rounded-md disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2';

      const variants: Record<ButtonVariant, string> = {
        primary:
          'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] focus:ring-[var(--color-primary)]',
        secondary:
          'bg-[var(--color-bg-secondary)] text-[var(--color-text)] hover:bg-[var(--color-bg-tertiary)] focus:ring-[var(--color-primary)]',
        danger:
          'bg-[var(--color-error)] text-white hover:opacity-90 focus:ring-[var(--color-error)]',
        success:
          'bg-[var(--color-success)] text-white hover:opacity-90 focus:ring-[var(--color-success)]',
        warning:
          'bg-[var(--color-warning)] text-white hover:opacity-90 focus:ring-[var(--color-warning)]',
        info: 'bg-[var(--color-info)] text-white hover:opacity-90 focus:ring-[var(--color-info)]',
        ghost:
          'text-[var(--color-text)] hover:bg-[var(--color-bg-secondary)] focus:ring-[var(--color-primary)]',
        cancel:
          'text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg-secondary)] focus:ring-[var(--color-primary)]',
      };

      const sizes: Record<string, string> = {
        sm: 'px-2 py-1 text-xs',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base',
      };

      const width = this.fullWidth ? 'w-full' : '';

      return `${base} ${variants[this.variant]} ${sizes[this.size]} ${width}`;
    },
    customClass(): string {
      return this.class;
    },
  },
  methods: {
    handleClick(event: MouseEvent) {
      if (!this.disabled && !this.loading) {
        this.$emit('click', event);
      }
    },
  },
});
</script>

<style scoped>
button {
  cursor: pointer;
  border: none;
  font-family: inherit;
}

button:disabled {
  cursor: not-allowed;
}
</style>
