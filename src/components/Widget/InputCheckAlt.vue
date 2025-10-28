<template>
  <label :class="Class ?? 'flex items-center text-sm text-gray-700 cursor-pointer'">
    <input type="checkbox" class="hidden" :checked="isChecked" @change="toggle" ref="checkbox" />
    <span class="w-4 h-4 mr-2 flex items-center justify-center border-2 rounded-sm" :class="{
      'bg-red-100 border-[#AD5160]': isChecked,
      'border-gray-300': !isChecked && !indeterminate,
      'font-semibold': !isChecked,
      'border-[#AD5160]': indeterminate
    }">
      <svg v-if="isChecked" class="w-3 h-3 text-[#AD5160]" fill="none" viewBox="0 0 24 24" stroke="currentColor"
        stroke-width="3">
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
      </svg>
      <svg v-else-if="indeterminate" class="w-3 h-3 text-red-500" fill="currentColor" viewBox="0 0 24 24">
        <rect x="5" y="11" width="14" height="2" rx="1" />
      </svg>
    </span>
    {{ title }}
  </label>
</template>

<script setup lang="ts">
import { onMounted, watch, ref, computed } from 'vue'

const props = defineProps<{
  modelValue: any[]
  value: any
  title: string
  Class?: string
  indeterminate?: boolean
}>()

const emit = defineEmits(['update:modelValue'])

const checkbox = ref<HTMLInputElement | null>(null)

const isChecked = computed(() => props.modelValue.includes(props.value));

const toggle = () => {
  let newModelValue;
  if (isChecked.value) {
    newModelValue = props.modelValue.filter(item => item !== props.value);
  } else {
    newModelValue = [...props.modelValue, props.value];
  }
  emit('update:modelValue', newModelValue);
};

watch(() => props.indeterminate, () => {
  if (checkbox.value) {
    checkbox.value.indeterminate = !!props.indeterminate
  }
})

onMounted(() => {
  if (checkbox.value) {
    checkbox.value.indeterminate = !!props.indeterminate
  }
})
</script>
