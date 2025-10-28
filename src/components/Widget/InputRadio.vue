<template>
  <div class="w-full">
    <label :class="[
      'flex items-center gap-2 cursor-pointer',
      modelValue === item.key ? 'selected' : ''
    ]">
      <!-- Hidden native radio input -->
      <input type="radio" :value="item.key" :checked="modelValue === item.key"
        @change="$emit('update:modelValue', item.key)" class="hidden peer" />

      <!-- Custom UI -->
      <div class="flex flex-col">
        <!-- Custom Radio Circle -->
        <span class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
          :class="modelValue === item.key ? 'border-[#a2464f]' : 'bg-white'">
          <span v-if="modelValue === item.key" class="w-3 h-3 bg-[#a2464f] rounded-full"></span>
        </span>

        <!-- Label -->
        <span class="font-medium text-black leading-none">
          {{ item.label }}
        </span>
      </div>
    </label>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  props: {
    item: {
      type: Object as () => { key: string | number; label: string },
      required: true
    },
    modelValue: {
      type: [String, Number, Boolean],
      required: true
    }
  },
  emits: ['update:modelValue']
})
</script>
