<template>
  <div class="relative inline-block text-left">
    <Button @click="toggle" class="mb-4 gap-2" variant="cancel">
      <WidgetIcon icon="plus"></WidgetIcon> Filter
    </Button>

    <div v-if="open" class="absolute z-10 top-9 w-64 bg-white border border-gray-300 rounded-lg shadow-lg"
      @mouseleave="toggle">
      <div class="relative p-2">
        <input type="text" placeholder="Search"
          class="pl-10 pr-4 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
          <WidgetIcon icon="search" />
        </span>
      </div>
      <div class="max-h-80 overflow-y-auto divide-y divide-gray-100 p-2 text-lg">
        <div v-for="(group, groupName) in filteredGroups" :key="groupName" class="py-1">
          <h4 class="text-xs font-semibold text-gray-400 uppercase mb-1">
            {{ $t(groupName) }}
          </h4>
          <div v-for="item in group" :key="item" class="px-2 py-2 hover:bg-gray-100 rounded cursor-pointer text-sm">
            {{ $t(item) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";

const open = ref(false);
const search = ref("");

const toggle = () => (open.value = !open.value);

const groups = {
  "Pharmacy Info": ["Pharmacy name", "Pharmacy number"],
  Location: ["Postcode", "City", "Country"],
  Purchase: [
    "Ordered in the last",
    "Amount of Purchases",
    "Total purchase value",
    "Average purchase value",
  ],
  Contact: ["Contact person", "Email", "Number"],
  Creation: ["Created at"],
};

const filteredGroups = computed(() => {
  if (!search.value.trim()) return groups;

  const query = search.value.toLowerCase();
  const result: Record<string, string[]> = {};

  for (const [groupName, items] of Object.entries(groups)) {
    const filtered = items.filter((item) => item.toLowerCase().includes(query));
    if (filtered.length) result[groupName] = filtered;
  }

  return result;
});
</script>
