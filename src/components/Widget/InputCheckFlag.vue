<template>
  <div>
    <label class="flex gap-2 items-center">
      <input type="checkbox" class="sr-only peer" :value="value" v-model="localValue" />
      <div class="w-4 h-4 rounded border-2 flex items-center justify-center 
        transition-all peer-checked:border-[#AD5160] peer-checked:bg-[#FAEEF0]">
        <svg v-if="isChecked" xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-[#AD5160]" viewBox="0 0 20 20"
          fill="currentColor">
          <path fill-rule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8.001 8a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clip-rule="evenodd" />
        </svg>
      </div>
      <WidgetIcon v-if="flag" :icon="flag" />
      <span class="">{{ title }}</span>

    </label>
    <p v-if="subtitle" class="text-reguler ml-6">{{ subtitle }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'WidgetInputCheck',
  props: {
    modelValue: {
      type: Array,
      required: true,
    },
    value: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    flag: {
      type: String,
    },
    subtitle: {
      type: String,
      required: false,
    },
  },
  emits: ['update:modelValue'],
  computed: {
    safeModelValue(): string[] {
      return Array.isArray(this.modelValue) ? this.modelValue as string[] : []
    },
    isChecked(): boolean {
      return this.safeModelValue.includes(this.value)
    },
    localValue: {
      get(): string[] {
        return this.safeModelValue
      },
      set(val: string[]) {
        this.$emit('update:modelValue', val)
      }
    }
  }
})
</script>
