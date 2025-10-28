<template>
  <transition name="fade">
    <div
      v-if="toastVisible"
      class="fixed top-4 right-4 z-50 px-4 py-2 rounded shadow text-white"
      :class="variantClass"
      role="alert"
    >
      {{ loading.Toast.message }}
    </div>
  </transition>
</template>

<script lang="ts">
import { defineComponent, computed, watch } from "vue";
import { useLoading } from "@/store"; // Adjust path to your Pinia store

export default defineComponent({
  name: "Toast",
  setup() {
    const loading = useLoading();

    const toastVisible = computed(() => loading.toast);

    const variantClass = computed(() => {
      switch (loading.Toast.type) {
        case "success":
          return "bg-green-500";
        case "error":
          return "bg-red-500";
        case "warning":
          return "bg-yellow-500 text-black";
        default:
          return "bg-blue-500";
      }
    });

    // Watch for toast = true → auto-dismiss after 3s
    watch(
      () => loading.toast,
      (val) => {
        if (val) {
          setTimeout(() => {
            loading.toast = false;
          }, 3000);
        }
      }
    );

    return {
      loading,
      toastVisible,
      variantClass,
    };
  },
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
