<template>
  <div class="rounded-full bg-gray-200 text-gray-600 flex items-center justify-center" :style="{
    width: sizePx,
    height: sizePx,
    fontSize: fontSizePx,
  }">
    {{ $t(title) }}
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  size: {
    type: Number,
    default: 32, // default to 32px
  },
  title: {
    type: String,
    default: 'OC',
  },
})

// Helper: size in px string
const sizePx = `${props.size}px`

const fontSizePx = `${Math.round(props.size / 2.2)}px`
</script>
