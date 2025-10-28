<template>
  <div class="bg-white rounded-lg p-2 w-64">
    <div v-if="isSearch" class="relative mb-4">
      <input type="text" :placeholder="$t(searchPlacholder)"
        class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <WidgetIcon icon="search" class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
    </div>

    <div class="max-h-60 overflow-y-auto pr-2">
      <div v-if="selectAll" class="flex items-center mb-2">
        <WidgetInputCheckAlt :id="'select_all'" v-model="allSelected" :title="$t('Select All')"
          @change="toggleSelectAll" class="text-sm flex items-center text-gray-700 cursor-pointer" />
      </div>

      <WidgetLine v-if="selectAll" class="my-2" />

      <div v-for="option in list" :key="option.value" class="flex items-center mb-2">
        <WidgetInputCheckAlt
          v-model="selectedCities"
          :id="option.value"
          :value="option"
          :title="$t(option.label)"
          class="text-sm flex items-center text-gray-700 cursor-pointer"
          @change="applySelection"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from "vue";
interface Select {
  label: string;
  value: string;
}
interface Props {
  list?: Select[];
  modelValue?: Select[];
  isSearch?: boolean;
  searchPlacholder?: string;
  border?: boolean;
  selectAll?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isSearch: false,
  border: true,
  selectAll: false,
  searchPlacholder: "",
  list: () => [],
  modelValue: () => [],
});

const selectedCities = ref<Select[]>([]);

const allSelected = ref<Select[]>([]);

// Keep internal selection in sync with external v-model and current list,
// mapping by option.value to ensure reference equality with list items.
function syncSelectedFromProps() {
  const model = props.modelValue ?? [];
  const list = props.list ?? [];
  const selectedValues = new Set((model as any[]).map((m: any) => m?.value));
  selectedCities.value = (list as any[]).filter((opt: any) =>
    selectedValues.has(opt?.value)
  );
}

watch(
  () => [props.modelValue, props.list],
  () => syncSelectedFromProps(),
  { immediate: true, deep: true }
);

const emit = defineEmits(["apply"]);

const applySelection = () => {
  emit("apply", selectedCities.value);
};

const isAllChecked = computed(() => {
  return (
    selectedCities.value.length === props.list.length && props.list.length > 0
  );
});

const toggleSelectAll = () => {
  if (isAllChecked.value) {
    selectedCities.value = [];
  } else {
    selectedCities.value = [...props.list];
  }
  applySelection()
};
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
