<template>
  <div>
    <label class="cursor-pointer select-none">
      <div class="flex gap-2 items-center">
        <input type="checkbox" class="sr-only peer" v-model="modelValue"
          @click="$emit('update:modelValue', !modelValue)" />
        <div class="w-4 h-4 rounded border-2 flex items-center justify-center 
          transition-all peer-checked:border-[#AD5160] peer-checked:bg-[#FAEEF0]">
          <svg v-if="modelValue" xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-[#AD5160]" viewBox="0 0 20 20"
            fill="currentColor">
            <path fill-rule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8.001 8a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clip-rule="evenodd" />
          </svg>
        </div>
  
        <span class="text-sm">{{ $t(title) }}</span>
      </div>

      <p v-if="subtitle" class="text-reguler ml-6 text-[12px]">{{ $t(subtitle) }}</p>
    </label>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'

export default defineComponent({
  name: 'WidgetInputCheck',
  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    subtitle: {
      type: String,
      required: false,
    },
  },
  emits: ['update:modelValue'],

  computed: {
    safeModelValue(): boolean {
      return this.modelValue ? this.modelValue as boolean : false
    },

  }
})
</script>
