<script setup lang="ts">
defineProps({
  path: String,
  size: {
    type: [String, Number],
    default: 24
  },
  color: {
    type: String,
    default: 'currentColor'
  },
  class: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" :class="class"
    xmlns="http://www.w3.org/2000/svg">
    <path :d="path" />
  </svg>
</template>
