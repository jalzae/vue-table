<template>
  <div class="w-64">
    <label :class="headerBold ? 'font-bold' : 'text-sm'" class="block text-gray-700 mb-1 ">
      {{ label }}
    </label>
    <div class="relative">
      <select v-model="selected" @change="emitChange"
        class="block w-full font-medium appearance-none bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 pr-8 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500">
        <option v-for="option in options" :key="option.value" :value="option">
          {{ option.label }}
        </option>
      </select>

      <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-black">
        <WidgetIcon icon="chevrondown" class="w-4 h-4" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, defineProps, defineEmits } from "vue";

interface Option {
  label: string;
  value: string;
}

interface Props {
  modelValue: Option;
  options: Option[];
  label?: string;
  headerBold?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  headerBold: false,
});

const emit = defineEmits(["update:modelValue"]);

const selected = ref(props.modelValue);

watch(
  () => props.modelValue,
  (newVal) => {
    selected.value = newVal;
  }
);

function emitChange() {
  emit("update:modelValue", selected.value);
}
</script>
