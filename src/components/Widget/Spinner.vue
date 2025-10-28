<template>
  <div class="relative w-full h-full" role="status" aria-label="Loading">
    <div v-for="i in 8" :key="i" class="absolute top-0 left-0 w-full h-full"
      :style="{ transform: `rotate(${(i - 1) * 45}deg)` }">
      <div class="absolute top-0 left-1/2 dot animate-dot" :style="{ animationDelay: `${(i - 1) * 0.1}s` }" />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({})
</script>

<style scoped>
.dot {
  width: 17%;
  height: 17%;
  background-color: #ad5160;
  border-radius: 9999px;
  transform: translateX(-50%);
}

@keyframes dotFadeScale {
  0% {
    transform: translateX(-50%) scale(1);
    opacity: 1;
  }

  50% {
    transform: translateX(-50%) scale(1.6);
    opacity: 0.3;
  }

  100% {
    transform: translateX(-50%) scale(1);
    opacity: 1;
  }
}

.animate-dot {
  animation: dotFadeScale 2s linear infinite;
}
</style>
