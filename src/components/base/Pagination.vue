<template>
  <div class="pagination-wrapper">
    <div class="pagination-info">
      <label
        for="perPage"
        class="per-page-label"
      >Items per page:</label>
      <select
        id="perPage"
        v-model.number="localPerPage"
        class="per-page-select"
        @change="updatePerPage"
      >
        <option :value="5">5</option>
        <option :value="10">10</option>
        <option :value="25">25</option>
        <option :value="50">50</option>
        <option :value="100">100</option>
      </select>

      <span class="pagination-text">
        {{ startItem }} - {{ endItem }} of {{ total }}
      </span>
    </div>

    <div class="pagination-controls">
      <Button
        variant="secondary"
        size="sm"
        :disabled="currentPage === 1"
        @click="previousPage"
      >
        <Icon
          icon="chevronleft"
          size="16"
          class="mr-1"
        />
        Previous
      </Button>

      <div class="pagination-pages">
        <Button
          v-for="page in visiblePages"
          :key="page"
          :variant="page === currentPage ? 'primary' : 'secondary'"
          size="sm"
          @click="goToPage(page)"
        >
          {{ page }}
        </Button>
      </div>

      <Button
        variant="secondary"
        size="sm"
        :disabled="currentPage === totalPages"
        @click="nextPage"
      >
        Next
        <Icon
          icon="chevronright"
          size="16"
          class="ml-1"
        />
      </Button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import Button from "./Button.vue";
import Icon from "./Icon.vue";

export default defineComponent({
  name: "Pagination",
  components: {
    Button,
    Icon,
  },
  props: {
    total: {
      type: Number,
      required: true,
    },
    currentPage: {
      type: Number,
      default: 1,
    },
    perPage: {
      type: Number,
      default: 10,
    },
    maxVisiblePages: {
      type: Number,
      default: 5,
    },
  },
  emits: ["update:current-page", "update:per-page"],
  data() {
    return {
      localPerPage: this.perPage,
    };
  },
  computed: {
    totalPages(): number {
      return Math.ceil(this.total / this.localPerPage);
    },
    startItem(): number {
      return (this.currentPage - 1) * this.localPerPage + 1;
    },
    endItem(): number {
      return Math.min(this.currentPage * this.localPerPage, this.total);
    },
    visiblePages(): number[] {
      const pages: number[] = [];
      const totalPages = this.totalPages;
      const current = this.currentPage;
      const max = this.maxVisiblePages;

      let start = Math.max(1, current - Math.floor(max / 2));
      let end = Math.min(totalPages, start + max - 1);

      if (end - start < max - 1) {
        start = Math.max(1, end - max + 1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      return pages;
    },
  },
  watch: {
    perPage(newVal) {
      this.localPerPage = newVal;
    },
  },
  methods: {
    previousPage() {
      if (this.currentPage > 1) {
        this.$emit("update:current-page", this.currentPage - 1);
      }
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.$emit("update:current-page", this.currentPage + 1);
      }
    },
    goToPage(page: number) {
      this.$emit("update:current-page", page);
    },
    updatePerPage() {
      this.$emit("update:per-page", this.localPerPage);
      this.$emit("update:current-page", 1);
    },
  },
});
</script>

<style scoped>
.pagination-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-lg);
  padding: var(--spacing-lg);
  background-color: var(--color-bg);
  border-top: 1px solid var(--color-border);
  flex-wrap: wrap;
}

.pagination-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.per-page-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.per-page-select {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-size: var(--font-size-sm);
  cursor: pointer;
}

.per-page-select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.pagination-text {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  min-width: 120px;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.pagination-pages {
  display: flex;
  gap: var(--spacing-xs);
}

.mr-1 {
  margin-right: var(--spacing-sm);
}

.ml-1 {
  margin-left: var(--spacing-sm);
}

@media (max-width: 640px) {
  .pagination-wrapper {
    flex-direction: column;
    align-items: stretch;
  }

  .pagination-controls {
    justify-content: center;
    flex-wrap: wrap;
  }

  .pagination-pages {
    justify-content: center;
  }
}
</style>
