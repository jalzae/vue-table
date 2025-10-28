<template>
  <div class="relative overflow-hidden flex justify-center">
    <img :src="src" :alt="alt" class="w-full h-auto max-h-[50vh] object-contain" ref="imageRef" :class="classing" @load="onImageLoad"
      @error="onImageError" v-show="!error" />
    <div v-if="error" class="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-shimmer"
      style="background-size: 200% 100%"></div>
    <div v-if="error" class="absolute inset-0 flex items-center justify-center text-gray-500 text-wrap break-words">
      <span>{{ $t('Widget.Image.1') }}</span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import { useImage } from "~/store/image";

export default defineComponent({
  name: "ImagePreview",
  setup() {
    const image = useImage();

    return {
      image
    }
  },
  computed: {
    src() {
      return this.image.src
    },
    alt() {
      return this.image.alt
    },
    classing() {
      return this.image.class
    }
  },
  data() {
    return {
      loadingProgress: 0,
      error: false as boolean
    };
  },
  methods: {
    onImageLoad() {
      this.loadingProgress = 100;
    },
    onImageError() {
      this.error = true;
      this.loadingProgress = 100;
    }
  }
});
</script>

<style scoped>
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }

  100% {
    background-position: 200% 0;
  }
}

.animate-shimmer {
  animation: shimmer 1.5s infinite;
}
</style>
