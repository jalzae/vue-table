<template>
  <h2 :class="Class ? Class : 'text-3xl font-semibold text-gray-800'">{{ $t(title) }}</h2>
</template>
<script lang='ts'>
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'WidgetTitle',
  props: {
    title: String,
    Class: {
      type: String,
      required: false
    }
  },
})
</script>