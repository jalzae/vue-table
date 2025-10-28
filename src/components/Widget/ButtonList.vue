<template>
  <div
    class="card flex"
    :class="classCustom"
  >
    <Button
      v-for="items in list"
      :key="items.action"
      class="btn"
      :class="items.class"
      @click="$emit(items.action)"
    >

      <i
        :class="items.icon"
        class="mr-1"
      ></i>
      {{ $t(items.text) }}
    </Button>
  </div>
</template>
<script lang='ts'>
import { defineComponent, type PropType } from "vue";
import type { buttonList } from "~~/model/format";
export default defineComponent({
  props: {
    list: {
      type: Array as PropType<buttonList[]>,
      required: true,
    },
    classCustom: {
      type: String,
      default: "",
    },
  },
});
</script>