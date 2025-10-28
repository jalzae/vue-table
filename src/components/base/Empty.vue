<template>
  <div :class="emptyClass">
    <div class="empty-content">
      <img
        v-if="img"
        :src="img"
        :alt="title"
        class="empty-image"
      />
      <div v-else class="empty-icon">
        <Icon icon="search" size="48" />
      </div>

      <h3 class="empty-title">{{ title }}</h3>
      <p v-if="text" class="empty-text">{{ text }}</p>

      <Button
        v-if="showButton"
        variant="primary"
        @click="handleAction"
        class="mt-4"
      >
        {{ buttonText }}
      </Button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import Icon from './Icon.vue';
import Button from './Button.vue';

export default defineComponent({
  name: 'Empty',
  components: {
    Icon,
    Button,
  },
  props: {
    title: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      default: '',
    },
    img: {
      type: String,
      default: '',
    },
    showButton: {
      type: Boolean,
      default: false,
    },
    buttonText: {
      type: String,
      default: 'Add',
    },
    customClass: {
      type: String,
      default: '',
    },
  },
  emits: ['action'],
  computed: {
    emptyClass(): string {
      return `empty-state ${this.customClass}`;
    },
  },
  methods: {
    handleAction() {
      this.$emit('action');
    },
  },
});
</script>

<style scoped>
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-2xl);
  text-align: center;
  min-height: 300px;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-lg);
}

.empty-image {
  width: 120px;
  height: 120px;
  object-fit: contain;
  opacity: 0.5;
}

.empty-icon {
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  color: var(--color-text-tertiary);
}

.empty-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  margin: 0;
}

.empty-text {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin: 0;
  max-width: 400px;
}

.mt-4 {
  margin-top: var(--spacing-lg);
}
</style>
