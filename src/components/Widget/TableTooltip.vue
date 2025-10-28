<template>
  <div :class="Class ?? 'rounded-xl overflow-hidden shadow'">
    <!-- Search Bar -->
    <div v-if="isSearch" class="flex flex-wrap items-center justify-between m-4">
      <div class="flex items-center space-x-2">
        <div class="relative">
          <input
            type="text"
            :placeholder="SearchPlaceholder ? $t(SearchPlaceholder) : $t('Search')"
            class="pl-8 pr-4 py-[7px] border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary w-64"
            v-model="searchQuery"
          />
          <span class="absolute inset-y-0 left-0 flex items-center pl-1 text-gray-500">
            <WidgetIcon icon="search" />
          </span>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div :class="[ClassTable, rounded ? 'rounded-xl overflow-hidden' : '', overflow ? 'overflow-auto' : '']">
      <table class="min-w-full">
        <!-- Header -->
        <thead v-if="isHeader" class="h-12 text-sm text-white bg-primary">
          <tr>
            <th
              v-for="(col, i) in format.header"
              :key="col.name"
              class="px-4 py-2 font-semibold text-left cursor-pointer text-md whitespace-nowrap"
              @click="toggleSort(col, i)"
            >
              <div class="flex items-center justify-between w-full gap-2">
                <span>{{ $t(col.name == "Number" ? `table_${col.name}` : col.name) }}</span>
                <div v-if="col.sort">
                  <WidgetIcon v-if="col.sort == 'all'" icon="arrowupdown" class="small-icon" />
                  <WidgetIcon v-else-if="col.sort == 'asc'" icon="arrowup" class="small-icon" />
                  <WidgetIcon v-else-if="col.sort == 'desc'" icon="arrowdown" class="small-icon" />
                </div>
              </div>
            </th>
            <th v-if="format.actionList"></th>
          </tr>
        </thead>

        <!-- Body -->
        <tbody class="bg-white border border-t border-gray-200 divide-y divide-gray-200">
          <!-- Empty State -->
          <tr v-if="list.length == 0 && !loader">
            <td v-if="empty != ''" class="px-4 py-3 text-sm text-center text-gray-800" colspan="100%">
              <WidgetEmpty
                :title="emptyPage[empty]?.title ?? ''"
                :text="emptyPage[empty]?.text ?? ''"
                :img="emptyPage[empty]?.img || ''"
                :Button="emptyPage[empty].Button"
              />
            </td>
            <td v-else class="px-4 py-3 text-sm text-center text-gray-800" colspan="100%">
              {{ $t("No data") }}
            </td>
          </tr>

          <!-- Loading State -->
          <tr v-if="loader" class="w-full">
            <td class="px-4 py-3 text-sm text-center text-gray-800" colspan="100%">
              <WidgetCircular />
            </td>
          </tr>

          <!-- Data Rows -->
          <tr v-else v-for="(item, index) in list" :key="index" class="hover:bg-gray-100">
            <td
              v-for="col in format.body"
              :key="col.model"
              class="px-4 py-3 text-sm text-gray-800"
              :class="col.class"
            >
              <!-- HTML Type (for applied_filter_html) -->
              <div v-if="col.type == 'html'" v-html="item[col.model]" :class="col.class"></div>

              <!-- DateTime Type -->
              <div v-else-if="col.type == 'datetime'">
                {{ displayDate(item[col.model]) }}
              </div>

              <!-- Date Type -->
              <div v-else-if="col.type == 'date'">
                {{ displayDate(item[col.model], "date") }}
              </div>

              <!-- Number Type -->
              <div v-else-if="col.type == 'number'" :class="col.class">
                {{ $helper.formatNumber(item[col.model]) ?? 0 }}
              </div>

              <!-- Default -->
              <span v-else>{{ item[col.model] ?? "-" }}</span>
            </td>

            <!-- Action List (3-dot menu) -->
            <td v-if="format.actionList && format.actionList.length > 0">
              <button
                style="margin: 10px !important"
                class="btn"
                @click="toggleDropdown(index)"
                :aria-expanded="isDropdownOpen === index"
                data-dropdown-toggle
              >
                <WidgetIcon icon="elipsisvertical" class="text-black" />
              </button>

              <div
                v-if="isDropdownOpen === index"
                :ref="(el) => { if (el) actionDropdownRefs[index] = el as HTMLElement; }"
                class="absolute z-10 inline-block mt-12 bg-white border border-gray-200 rounded-lg shadow-md right-5"
              >
                <ul class="whitespace-nowrap">
                  <li
                    v-for="items in format.actionList"
                    :key="items.action"
                    class="w-full hover:bg-gray-100"
                    :class="items.class ?? 'p-0.5'"
                    @click="$emit(items.action, item[items.model])"
                  >
                    <button
                      :disabled="items.disabled"
                      class="flex w-full p-2 text-sm text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <WidgetIcon v-if="items.icon" :icon="items.icon" class="mr-2" />
                      <p>{{ $t(items.text) }}</p>
                    </button>
                  </li>
                </ul>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="isPaging && list.length > 0" class="p-6">
      <WidgetPagination
        :Items="title_table"
        :ItensEnd="endId ?? id"
        :total="tableStore.totalPage"
        :initialPage="tableStore.currentPage"
        :initialItemsPerPage="tableStore.perPage"
        @pageChange="fetch"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from "vue";
import { useTable, useLoading } from "~/store";

export default defineComponent({
  name: "WidgetTableTooltip",
  setup() {
    const tableStore = useTable();
    const loading = useLoading();
    const actionDropdownRefs = ref<(HTMLElement | null)[]>([]);

    return {
      tableStore,
      loading,
      actionDropdownRefs,
    };
  },

  props: {
    format: {
      type: Object,
      required: true,
    },
    list: {
      type: Object,
      default: [],
    },
    isSearch: {
      type: Boolean,
      default: false,
    },
    isPaging: {
      type: Boolean,
      default: false,
    },
    isHeader: {
      type: Boolean,
      default: true,
    },
    Class: { type: String, default: "" },
    ClassTable: { type: String, default: "" },
    SearchPlaceholder: { type: String, default: "Search" },
    title_table: { type: String, default: "" },
    id: { type: String, default: "" },
    endId: { type: String },
    model: { type: String, default: "" },
    empty: { type: String, default: "" },
    rounded: { type: Boolean, default: false },
    overflow: { type: Boolean, default: true },
    pageName: { type: String, default: "" },
  },

  data() {
    return {
      isDropdownOpen: false as any,
      emptyPage: {
        filter: {
          img: "/empty/filter.png",
          Button: false,
          title: this.$t("No saved filter yet"),
          text: this.$t("You havent saved any filters yet Once you do theyll show up here"),
        },
      },
      searchQuery: "",
      debounceTimeout: null,
    };
  },

  watch: {
    searchQuery() {
      this.debounceSearch();
    },
  },

  methods: {
    debounceSearch() {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = setTimeout(() => {
        this.$emit("search", this.searchQuery);
      }, 500);
    },

    async fetch(data) {
      await this.$emit("fetch", data);
    },

    toggleSort(col: any, i: number) {
      if (col.sort) {
        let newSortValue;
        if (col.sort === "all") {
          newSortValue = "asc";
        } else if (col.sort === "asc") {
          newSortValue = "desc";
        } else if (col.sort === "desc") {
          newSortValue = "all";
        }

        this.$emit("update:format", {
          i,
          model: col.model,
          sort: newSortValue,
        });

        this.$emit("fetch", { page: 1, per_page: this.tableStore.perPage });
      }
    },

    toggleDropdown(index: any) {
      if (this.isDropdownOpen === index) {
        this.isDropdownOpen = null;
      } else {
        this.isDropdownOpen = index;
        this.$nextTick(() => {
          const dropdownElement = this.actionDropdownRefs[index];
          if (dropdownElement) {
            const handler = (event: MouseEvent) => {
              const target = event.target as HTMLElement;
              if (!dropdownElement.contains(target) && !target.closest("[data-dropdown-toggle]")) {
                this.isDropdownOpen = null;
                document.removeEventListener("mousedown", handler);
              }
            };
            document.addEventListener("mousedown", handler);
          }
        });
      }
    },

    displayDate(date: string, type = "year") {
      if (!date) return "-";
      const d = new Date(date);
      const pad = (n: number): string => n.toString().padStart(2, "0");

      const day = pad(d.getDate());
      const month = pad(d.getMonth() + 1);
      const year = d.getFullYear();
      const hours = pad(d.getHours());
      const minutes = pad(d.getMinutes());

      return type == "year"
        ? `${day}.${month}.${year} ${hours}:${minutes}`
        : `${day}.${month}.${year}`;
    },
  },

  computed: {
    loader(): boolean {
      return this.loading.table ?? false;
    },
  },
});
</script>

<style scoped>
.small-icon {
  width: 16px;
  height: 16px;
}
</style>
