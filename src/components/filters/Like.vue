<template>
  <div class="filter-like">
    <div class="like-controls">
      <!-- Like Status Selection -->
      <div class="status-group">
        <label class="label">Like Status:</label>
        <div class="status-options">
          <label class="option">
            <input
              v-model="likeStatus"
              type="radio"
              value="any"
              class="radio-input"
            />
            <span>Any</span>
          </label>
          <label class="option">
            <input
              v-model="likeStatus"
              type="radio"
              value="liked"
              class="radio-input"
            />
            <span>Liked</span>
          </label>
          <label class="option">
            <input
              v-model="likeStatus"
              type="radio"
              value="notLiked"
              class="radio-input"
            />
            <span>Not Liked</span>
          </label>
        </div>
      </div>

      <!-- Like Count -->
      <div class="count-group" v-if="likeStatus !== 'any'">
        <label class="label">Minimum Likes:</label>
        <div class="count-input-wrapper">
          <input
            v-model.number="minLikes"
            type="number"
            min="0"
            placeholder="0"
            class="count-input"
          />
          <span class="heart-icon">❤</span>
        </div>
      </div>
    </div>

    <button class="btn-apply" @click="applyFilter">Apply Filter</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';

interface LikeFilterValue {
  status: string;
  minLikes?: number;
}

export default defineComponent({
  name: 'LikeFilter',
  props: {
    modelValue: {
      type: Object as PropType<LikeFilterValue>,
      default: () => ({ status: 'any' }),
    },
  },
  emits: ['apply', 'update:modelValue'],
  data() {
    return {
      likeStatus: this.modelValue?.status || 'any',
      minLikes: this.modelValue?.minLikes || 0,
    };
  },
  watch: {
    modelValue(newVal) {
      if (newVal) {
        this.likeStatus = newVal.status || 'any';
        this.minLikes = newVal.minLikes || 0;
      }
    },
  },
  methods: {
    applyFilter() {
      const filterValue: LikeFilterValue = {
        status: this.likeStatus,
      };
      if (this.likeStatus !== 'any') {
        filterValue.minLikes = this.minLikes;
      }
      this.$emit('update:modelValue', filterValue);
      this.$emit('apply', filterValue);
    },
  },
});
</script>

<style scoped>
.filter-like {
  padding: var(--spacing-md);
  min-width: 280px;
}

.like-controls {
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

.status-group,
.count-group {
  display: flex;
  flex-direction: column;
}

.status-options {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.option {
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

.option:hover {
  background-color: var(--color-bg-secondary);
  border-color: var(--color-primary);
}

.radio-input {
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.count-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.count-input {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  padding-right: calc(var(--spacing-md) + 20px);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  background-color: var(--color-bg);
  color: var(--color-text);
}

.count-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.heart-icon {
  position: absolute;
  right: var(--spacing-md);
  font-size: 1.2rem;
  pointer-events: none;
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
