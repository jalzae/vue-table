<template>
  <div class="like-filter">
    <div class="filter-field">
      <label class="filter-label">❤️ Like Status</label>
      <div class="radio-group">
        <label class="radio-item">
          <input
            v-model="status"
            type="radio"
            value="any"
            class="filter-radio"
          />
          <span>Any</span>
        </label>
        <label class="radio-item">
          <input
            v-model="status"
            type="radio"
            value="liked"
            class="filter-radio"
          />
          <span>Liked</span>
        </label>
        <label class="radio-item">
          <input
            v-model="status"
            type="radio"
            value="notLiked"
            class="filter-radio"
          />
          <span>Not Liked</span>
        </label>
      </div>
    </div>

    <div v-if="status !== 'any'" class="filter-field">
      <label class="filter-label">Minimum Likes</label>
      <input
        type="number"
        v-model.number="minLikes"
        min="0"
        placeholder="Enter minimum likes"
        class="filter-input"
      />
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

.like-filter {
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
  name: "LikeFilter",
  props: {
    initialStatus: {
      type: String,
      default: "any",
    },
    initialMinLikes: {
      type: Number,
      default: 0,
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      status: this.initialStatus,
      minLikes: this.initialMinLikes,
    };
  },
  watch: {
    initialStatus(newVal) {
      this.status = newVal;
    },
    initialMinLikes(newVal) {
      this.minLikes = newVal;
    },
  },
  methods: {
    applyFilter() {
      const result = {
        status: this.status,
      } as any;

      if (this.status !== "any") {
        result.minLikes = this.minLikes;
      }

      this.$emit("apply", result);
    },
  },
});
</script>
