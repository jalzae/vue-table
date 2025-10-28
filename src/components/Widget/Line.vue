<template>
  <div :class="Class" class="border-t bg-gray-300"></div>
</template>
<script lang='ts'>
import { defineComponent } from 'vue'
export default defineComponent({
  props: {
    Class: String
  }
})
</script>