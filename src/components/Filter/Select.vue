<template>
  <div class="bg-white rounded-lg p-2 w-64">
    <!-- Search box -->
    <div v-if="isSearch" class="relative mb-4">
      <input
        type="text"
        :placeholder="$t(searchPlacholder)"
        v-model="keyword"
        @keyup.enter="applyAdd"
        @input="onKeywordSearch()"
        class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
      />
      <WidgetIcon
        icon="search"
        class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
      />
    </div>

    <!-- List -->
    <div class="max-h-60 overflow-y-auto pr-2">
      <!-- all selected -->
      <div v-if="selectAll" class="flex items-center mb-2">
        <WidgetInputCheckAlt
          :id="'select_all'"
          v-model="allSelected"
          :title="
            $t('Select All With Count', {
              current: selectedCities.length,
              total: filteredList.length,
            })
          "
          :value="'select_all'"
          @change="toggleSelectAll"
          class="text-sm flex items-center text-gray-700 cursor-pointer"
        />
      </div>

      <WidgetLine v-if="selectAll" class="my-2" />
      <!-- single select -->
      <div
        v-for="option in filteredList"
        :key="option.value"
        class="flex items-center mb-2"
      >
        <WidgetInputCheckAlt
          v-model="selectedCities"
          :id="option.value"
          :value="option.value"
          :title="
            $t(
              option.label === 'Archive' || option.value === 'Archive'
                ? `filter_${option.label || option.value}`
                : option.label || option.value
            )
          "
          class="text-sm flex items-center text-gray-700 cursor-pointer"
        />
      </div>

      <div
        v-if="filteredList.length === 0 && keyword.length > 0"
        class="text-sm text-gray-400 p-2 text-left cursor-pointer"
        @click="applyAdd"
      >
        {{ $t("Add") + " " }}<span class="text-black">{{ $t(keyword) }}</span>
      </div>
    </div>

    <div
      v-if="(selectedCities.length != 0 && !isFlex) || isAllChecked"
      class="flex justify-end"
    >
      <button
        @click="applySelection"
        class="bg-pink-100 text-primary px-4 py-2 rounded-lg font-semibold hover:bg-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-300"
      >
        {{ $t("Apply") }}
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from "vue";

type Option = { label: string; value: string };
import api from "~/api";
export default defineComponent({
  name: "SearchableList",
  mixins: [api],
  props: {
    list: {
      type: Array as PropType<(string | Option)[]>,
      default: () => [],
    },
    isSearch: {
      type: Boolean,
      default: false,
    },
    searchPlacholder: {
      type: String,
      default: "",
    },
    border: {
      type: Boolean,
      default: true,
    },
    selectAll: {
      type: Boolean,
      default: false,
    },
    modelValue: {
      type: Array as PropType<string[]>,
      default: () => [],
    },
    isFlex: {
      type: Boolean,
      default: false,
    },
    column: {
      type: String,
      default: "",
    },
  },

  emits: ["apply", "fetch"],

  data() {
    return {
      selectedCities: [] as string[],
      allSelected: [] as string[],
      allSelectedCondition: false,
      keyword: "",
      debounceTimer: null as number | null,
      localList: [] as (string | Option)[],
    };
  },

  computed: {
    normalizedList(): Option[] {
      const listToUse = this.localList.length > 0 ? this.localList : this.list;
      return (listToUse as any[]).map((item: any) =>
        typeof item === "string" ? { label: item, value: item } : item
      );
    },

    filteredList(): Option[] {
      if (!this.keyword) return this.normalizedList;
      const q = this.keyword.toLowerCase();
      return this.normalizedList.filter(
        (item) =>
          (item.label || "").toLowerCase().includes(q) ||
          (item.value || "").toLowerCase().includes(q)
      );
    },

    isAllChecked(): boolean {
      return (
        this.selectedCities.length === this.normalizedList.length &&
        this.normalizedList.length > 0
      );
    },
  },

  watch: {
    modelValue: {
      handler(val: string[]) {
        const incoming = Array.isArray(val) ? val : [];
        // Only update if the array actually changed (different values, not just reactive updates)
        const hasChanged =
          this.selectedCities.length !== incoming.length ||
          !this.selectedCities.every((item, index) => item === incoming[index]);

        if (hasChanged) {
          this.selectedCities = [...incoming];
        }
      },
      immediate: true,
      // Removed deep: true to prevent resetting during user interaction
    },
    selectedCities: {
      handler() {
        if (this.isAllChecked) {
          this.allSelected = ["select_all"];
          this.allSelectedCondition = true;
        } else {
          this.allSelected = [];
          this.allSelectedCondition = false;
        }
      },
      deep: true,
      immediate: true,
    },
  },

  methods: {
    async onKeywordSearch() {
      try {
        if (!this.isSearch || !this.column || this.column == "") return;

        const term = (this.keyword || "").trim();

        this.route.allFilter.params.column = this.column;
        this.route.allFilter.params.search = term;
        this.route.allFilter.params.type = this.table.selectedContactType;

        const res = await this.sendRequest(this.route.allFilter as any);

        if (res.status && Array.isArray(res.data)) {
          this.localList = res.data.map((e: any) => ({
            label: e,
            value: e,
          }));
        }
      } catch (e) {
        if (this.getDev && this.getDev()) console.log(e);
      }
    },
    applySelection() {
      this.$emit("apply", this.selectedCities);
    },
    applyAdd() {
      const term = this.keyword?.trim();
      if (!term) return;
      this.$emit("apply", [term]);
    },
    toggleSelectAll() {
      if (this.isAllChecked) {
        this.selectedCities = [];
      } else {
        this.selectedCities = this.normalizedList.map((i) => i.value);
      }
    },
  },
  mounted() {
    if (this.isSearch && this.column) {
      this.onKeywordSearch();
    }
  },
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style>
