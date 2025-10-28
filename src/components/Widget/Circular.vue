<template>
  <div
    class="flex flex-col items-center justify-center text-center py-16 space-y-4"
  >
    <div class="p-3 rounded-lg w-20 h-[80px]">
      <WidgetSpinner />
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
  name: "WidgetCircular",
});
</script>
