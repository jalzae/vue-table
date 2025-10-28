<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"
  >
    <div class="max-w-[100px] max-h-[100px] w-full h-full">
      <WidgetSpinner />
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
  name: "WidgetLoading",
});
</script>
