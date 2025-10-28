<template>
  <div
    class="flex flex-col sm:flex-row justify-between items-center gap-4 w-full"
  >
    <div
      class="flex items-center border border-gray-200 rounded-md text-gray-800"
    >
      <button
        @click="handlePrevious"
        :disabled="currentPage === 1"
        class="flex items-center px-3 py-2 text-sm border-r border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        :class="{ 'text-gray-400': currentPage === 1 }"
      >
        <WidgetIcon icon="arrowleft" class="w-4 h-4 mr-1" />
        {{ $t("Previous") }}
      </button>

      <!-- Use visiblePages here -->
      <template v-for="(page, index) in visiblePages" :key="index">
        <button
          v-if="page !== '...'"
          @click="handlePageChange(page)"
          class="px-3 py-2 text-sm border-r border-gray-200 hover:bg-gray-50"
          :class="{
            'bg-red-100 font-medium text-red-500': currentPage === page,
          }"
        >
          {{ page }}
        </button>
        <button
          v-else
          class="px-3 py-2 text-sm border-r border-gray-200 text-gray-400 cursor-default"
          disabled
        >
          ...
        </button>
      </template>

      <button
        @click="handleNext"
        :disabled="currentPage === maxPage"
        class="flex items-center px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        :class="{ 'text-gray-400': currentPage === maxPage }"
      >
        {{ $t("Next") }}
        <WidgetIcon icon="arrowright" class="w-4 h-4 ml-1" />
      </button>
    </div>

    <div class="flex items-center gap-2 text-sm whitespace-nowrap">
      <span class="text-gray-600"
        >{{ $t(Items) }} {{ $t("per page") }}</span
      >
      <div class="relative">
        <select
          v-model="itemsPerPage"
          @change="handleItemsPerPageChange"
          class="block w-full font-medium appearance-none bg-white border border-gray-300 rounded-md shadow-sm py-2 pl-2 pr-6 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        >
          <option
            v-for="option in itemsPerPageOptions"
            :key="option"
            :value="option"
          >
            {{ option }}
          </option>
        </select>
        <div
          class="pointer-events-none absolute top-5 right-0 flex items-center px-2 text-black"
        >
          <WidgetIcon icon="chevrondown" class="w-4 h-4" />
        </div>
      </div>

      <span class="text-gray-600">
        {{
          $t("Showing") +
          " " +
          startItem +
          "-" +
          endItem +
          " " +
          $t("of") +
          " " +
          total
        }}
        {{ $t(ItensEnd) ? $t(ItensEnd) : $t("Contacts Pagination") }}
      </span>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
import { useTable } from "~/store";

export default defineComponent({
  name: "PaginationComponent",
  props: {
    initialPage: {
      type: Number,
      default: 1,
    },
    initialItemsPerPage: {
      type: Number,
      default: 10,
    },
    Items: {
      type: String,
      default: "Contacts",
    },
    ItensEnd: {
      type: String,
      default: "Contacts",
    },
  },
  setup() {
    const table = useTable();
    return { table };
  },
  emits: ["pageChange", "itemChange"],
  data() {
    return {
      currentPage: this.initialPage,
      itemsPerPage: this.initialItemsPerPage,
      itemsPerPageOptions: [5, 10, 20, 50, 100],
      totalItems: this.total,
    };
  },
  computed: {
    total(): number {
      return this.table.totalPage ?? 1;
    },
    maxPage(): number {
      return Math.ceil(this.total / this.itemsPerPage);
    },
    visiblePages(): (number | string)[] {
      const pages: (number | string)[] = [];
      const totalVisiblePages = 5;

      if (this.maxPage <= totalVisiblePages) {
        for (let i = 1; i <= this.maxPage; i++) {
          pages.push(i);
        }
      } else {
        // Always show first page
        pages.push(1);

        if (this.currentPage > 3) {
          pages.push("...");
        }

        const start = Math.max(2, this.currentPage - 1);
        const end = Math.min(this.maxPage - 1, this.currentPage + 1);

        for (let i = start; i <= end; i++) {
          pages.push(i);
        }

        if (this.currentPage < this.maxPage - 2) {
          pages.push("...");
        }

        // Always show last page
        pages.push(this.maxPage);
      }

      return pages;
    },
    showEllipsis(): boolean {
      return this.maxPage > 5 && !this.visiblePages.includes(this.maxPage - 1);
    },
    startItem(): number {
      return (this.currentPage - 1) * this.itemsPerPage + 1;
    },
    endItem(): number {
      return Math.min(this.currentPage * this.itemsPerPage, this.total);
    },
  },
  methods: {
    handlePageChange(page: any) {
      this.currentPage = page;
      this.$emit("pageChange", {
        page,
        per_page: this.itemsPerPage,
      });
    },
    handlePrevious() {
      if (this.currentPage > 1) {
        this.currentPage--;
        this.$emit("pageChange", {
          page: this.currentPage,
          per_page: this.itemsPerPage,
        });
      }
    },
    handleNext() {
      if (this.currentPage < this.maxPage) {
        this.currentPage++;
        this.$emit("pageChange", {
          page: this.currentPage,
          per_page: this.itemsPerPage,
        });
      }
    },
    handleItemsPerPageChange() {
      this.currentPage = 1;
      this.$emit("pageChange", {
        page: 1,
        per_page: this.itemsPerPage,
      });
    },
  },
  mounted() {
    this.currentPage = this.initialPage;
    this.itemsPerPage = this.initialItemsPerPage;
  },
});
</script>
