<template>
  <h3 class="bg-[#F9DEDC] px-4 py-2 text-xl rounded-lg w-full mb-2 font-semibold text-[#333333] text-wrap break-words">
    {{ $t(title) }}
  </h3>
</template>
<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
  name: "WidgetModalTitle",
  props: {
    title: String,
  },
});
</script>
