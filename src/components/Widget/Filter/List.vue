<template>
  <div class="w-full">
    <!-- Search input -->
    <div class="relative w-full p-2">
      <input
        type="text"
        v-model="searchFilter"
        :placeholder="$t('Search')"
        class="py-2 pl-10 pr-4 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
      />
      <span
        class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500"
      >
        <WidgetIcon icon="search" />
      </span>
    </div>

    <!-- Filtered list -->
    <li
      v-for="(fill, index) in filteredList"
      :key="index"
      class="px-4 py-2 text-sm text-gray-700"
      :class="{
        'cursor-pointer hover:text-primary hover:bg-[#faeef0]':
          fill.display !== 'label' && fill.display !== 'line',
        'text-gray-500': fill.display === 'label',
      }"
    >
      <!-- Label style -->
      <template v-if="fill.display === 'label'">
        <span class="text-sm text-gray-500 whitespace-nowrap">
          {{ $t(fill.text) }}
        </span>
      </template>

      <!-- Function style -->
      <template v-else-if="fill.display === 'function'">
        <span
          @click="$emit(fill.action, fill)"
          class="text-sm text-gray-500 whitespace-nowrap"
          :class="fill.class"
        >
          {{ $t(fill.text) }}
        </span>
      </template>

      <!-- Line style -->
      <template v-else-if="fill.display === 'line'">
        <div class="flex items-center">
          <div class="flex-grow border-t border-gray-300"></div>
          <span class="mx-2 text-xs text-gray-500 whitespace-nowrap">
            {{ $t(fill.text) }}
          </span>
          <div class="flex-grow border-t border-gray-300"></div>
        </div>
      </template>

      <!-- Dropright style -->
      <template v-else-if="fill.display === 'dropright'">
        <div
          @click.stop="activeTab(fill.action)"
          class="flex items-center justify-between"
        >
          <span>{{ $t(fill.text) }}</span>
          <WidgetIcon icon="chevronright" />
        </div>
      </template>

      <!-- Default (normal) -->
      <template v-else>
        <div
          @click="selectFilter(fill)"
          class="flex items-center justify-between ml-2"
          :class="fill.class"
        >
          <span>{{ $t(fill.text) }}</span>
        </div>
      </template>
    </li>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
  props: {
    filter: {
      type: Object,
      default: () => [],
    },
  },
  data() {
    return {
      searchFilter: "",
    };
  },
  computed: {
    filteredList() {
      if (!this.searchFilter) return this.filter;

      const keyword = this.searchFilter.toLowerCase();
      return this.filter.filter((item: any) =>
        this.$t(item.text).toLowerCase().includes(keyword)
      );
    },
  },
  methods: {
    selectFilter(item: any) {
      this.$emit("selectFilter", item);
    },
    activeTab(item: any) {
      this.$emit("activeTab", item);
    },
  },
});
</script>

<style scoped>
li {
  list-style: none;
}
</style>
