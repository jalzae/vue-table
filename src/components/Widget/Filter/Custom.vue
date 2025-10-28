<template>
  <div class="p-2 w-full">
    <!-- Search box -->
    <div v-if="isSearch" class="relative mb-4">
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="searchPlacholder"
        class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <WidgetIcon
        icon="search"
        class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
      />
    </div>

    <!-- List -->
    <div class="max-h-60 overflow-y-auto pr-2">
      <div
        @click="selectDoNotImport"
        class="flex items-center mb-2 cursor-pointer pl-2"
      >
        <p>{{ $t("Do Not Import") }}</p>
      </div>
      <WidgetLine />

      <!-- Filtered list -->
      <div
        v-for="city in filteredList"
        :key="city.label"
        class="flex items-center cursor-pointer hover:bg-gray-100 py-2 pl-2"
        @click="selectItem(city)"
      >
        <p>
          {{ $t(city.label) }} -
          <span
            v-if="city.value == 'Number'"
            class="text-gray-400 capitalize"
            >{{
              $t(city.value === "Number" ? "Number_Type" : city.value)
            }}</span
          >
          <span
            v-else-if="city.value == 'Date'"
            class="text-gray-400 capitalize"
            >{{
              $t(city.value === "Date" ? "Date_Type" : city.value)
            }}</span
          >
          <span v-else class="text-gray-400 capitalize">{{
            $t(city.value)
          }}</span>
        </p>
      </div>

      <WidgetLine />
      <div class="flex items-center my-2 cursor-pointer">
        <p
          @click="$emit('changeType')"
          class="text-[#AD5160] flex items-center gap-1"
        >
          <WidgetIcon icon="plus" class="w-4" />
          {{ $t("Widget.Filter.Custom.2") }}
        </p>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from "vue";

interface List {
  value: string;
  label: string;
}

export default defineComponent({
  name: "WidgetFilterCustom",
  props: {
    list: {
      type: Array as PropType<List[]>,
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
  },
  emits: ["apply", "changeType"],
  data() {
    return {
      searchQuery: "",
    };
  },
  computed: {
    filteredList(): List[] {
      if (!this.searchQuery) return this.list;
      const q = this.searchQuery.toLowerCase();
      return this.list.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.value.toLowerCase().includes(q)
      );
    },
  },
  methods: {
    selectItem(item: List) {
      const value = item.label + " - " + this.capitalize(item.value);
      this.$emit("apply", { value: value, item });
    },
    selectDoNotImport() {
      this.$emit("apply", {
        value: "Do Not Import",
        item: { label: "Do Not Import", value: "do_not_import" },
      });
    },
    capitalize(str: string) {
      if (!str) return "";
      return str.charAt(0).toUpperCase() + str.slice(1);
    },
  },
});
</script>
