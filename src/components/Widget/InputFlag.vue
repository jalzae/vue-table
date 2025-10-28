<template>
  <div class="w-full">
    <h2 class="text-gray-600 font-medium mb-4" v-if="title != ''">{{ title }}</h2>
    <div class="flex md:gap-[120px] sm:gap-4 w-full">
      <label v-for="lang in languages" :key="lang.code" class="flex items-center gap-2 cursor-pointer group">
        <!-- Using modelValue instead of selected -->
        <input type="radio" :checked="modelValue === lang.code" @change="$emit('update:modelValue', lang.code)"
          class="hidden peer" />

        <span class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
          :class="modelValue === lang.code ? 'border border-[#a2464f]' : 'bg-white border-gray-300'">
          <span v-if="modelValue === lang.code" class="w-2 h-2 bg-[#a2464f] rounded-full"></span>
        </span>

        <span class="text-black font-medium flex gap-2">
          <WidgetIcon :icon="lang.flag" /> {{ $t(lang.label) }}
        </span>
      </label>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'WidgetInputFlags',
  props: {
    title: {
      type: String,
      default: ''
    },
    modelValue: {
      type: String,
      required: true
    },
    languages: {
      type: Object, default: () => [
        { code: 'en', label: 'English', flag: 'en' },
        { code: 'de', label: 'German', flag: 'de' },
        { code: 'fr', label: 'French', flag: 'fr' }
      ]
    }
  },
})
</script>
