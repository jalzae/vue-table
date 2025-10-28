<template>
  <div>
    <label
      :class="[
        Class ?? 'flex items-center text-sm text-gray-700 cursor-pointer',
        { 'opacity-50 cursor-not-allowed': disabled },
      ]"
    >
      <input
        type="checkbox"
        class="hidden"
        :checked="modelValue === value"
        :disabled="disabled"
        @change="toggle"
        ref="checkbox"
      />
      <span
        class="w-4 h-4 mr-2 flex items-center justify-center border-2 rounded-sm"
        :class="{
          'bg-red-100 border-[#AD5160]': modelValue === value,
          '': modelValue !== value,
          'font-semibold': modelValue !== value,
          'border-[#AD5160]': indeterminate,
        }"
      >
        <svg
          v-if="modelValue === value"
          class="w-3 h-3 text-[#AD5160]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="3"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
        <svg
          v-else-if="indeterminate"
          class="w-3 h-3 text-red-500"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <rect x="5" y="11" width="14" height="2" rx="1" />
        </svg>
      </span>
      <span class="text-sm">{{ title ? $t(title) : "-" }}</span>
    </label>
    <p v-if="subtitle" class="text-reguler ml-6 text-[12px]">
      {{ $t(subtitle) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch, ref } from "vue";

const props = withDefaults(
  defineProps<{
    modelValue: any;
    value: any;
    title: string;
    Class?: string;
    indeterminate?: boolean;
    subtitle?: string;
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  }
);

const emit = defineEmits(["update:modelValue"]);

const checkbox = ref<HTMLInputElement | null>(null);

const toggle = () => {
  if (props.disabled) return;
  emit(
    "update:modelValue",
    props.modelValue === props.value ? null : props.value
  );
};

watch(
  () => props.indeterminate,
  () => {
    if (checkbox.value) {
      checkbox.value.indeterminate = !!props.indeterminate;
    }
  }
);

onMounted(() => {
  if (checkbox.value) {
    checkbox.value.indeterminate = !!props.indeterminate;
  }
});
</script>
