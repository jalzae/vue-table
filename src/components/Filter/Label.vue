<template>
  <div class=" z-10 mt-2 top-full left-0  rounded-md  w-full">
    <div v-if="isSearch" class="relative mb-2 p-2">
      <input type="text" :placeholder="$t(searchPlacholder)"
        class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        v-model="searchQuery" />
      <WidgetIcon icon="search" class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
    </div>

    <div v-for="option in list" :key="option" @click="apply(option)" class="cursor-pointer p-2 text-sm w-full"
      :class="classHoverItem ? classHoverItem : 'hover:bg-gray-100'">
      {{ $t(option) }}
    </div>
  </div>
</template>
<script lang='ts'>
import { defineComponent } from 'vue'
export default defineComponent({
  props: {
    list: {
      type: Array as PropType<string[]>,
      required: true
    },
    isSearch: {
      type: Boolean,
      default: false
    },
    searchPlacholder: {
      type: String,
      default: ""
    },
    classHoverItem: {
      type: String,
      default: "hover:bg-bgprimary"
    }
  },
  methods: {
    apply(option: any) {
      this.$emit("apply", { value: option })
    },
    close() {
      this.$emit("close")
    },
  },
  data() {
    return {
      searchQuery: "",
    }
  }
})
</script>