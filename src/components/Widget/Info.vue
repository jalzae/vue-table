<template>
  <div 
    class="flex items-center p-3 border border-green-300 bg-green-50 rounded-md text-sm text-green-800"
    :class="class"
    >
    <widgetIcon icon="mdiInformation" class="text-green-500" :class="iconClass" />

    <span class="ml-2">{{ $t(message) }}</span>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'WidgetInfo',
  props: {
    class: {
      type: String,
      default: ''
    },
    iconClass: {
      type: String,
      default: ''
    },
    message: {
      type: String,
      required: true
    }
  }
})
</script>
