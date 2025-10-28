<template>
  <div class="relative">
    <input type="text" :placeholder="searchPlaceholder || 'Search'"
      class="pl-10 pr-4 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      :class="class" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" />
    <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
      <WidgetIcon icon="search" />
    </span>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'SearchInput',
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    class: String,
    searchPlaceholder: {
      type: String,
      default: 'Search'
    }
  }
})
</script>
