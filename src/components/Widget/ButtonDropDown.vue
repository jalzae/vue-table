<template>
  <div
    ref="dropdownRef"
    :class="
      Class
        ? Class
        : 'absolute right-0 mt-10 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10'
    "
  >
    <div class="py-1">
      <NuxtLink
        v-for="item in list"
        :key="item.route"
        :to="item.disabled ? undefined : item.route"
        @click.prevent="item.disabled ? undefined : handleClick(item)"
        :class="[
          'flex items-center px-4 py-2 text-sm',
          item.disabled
            ? 'text-gray-400 cursor-not-allowed opacity-50 bg-gray-50'
            : 'text-gray-700 hover:bg-gray-100 cursor-pointer',
        ]"
        :style="item.disabled ? 'pointer-events: none;' : ''"
      >
        <WidgetIcon :icon="item.icon" class="mr-2 h-4 w-4" />
        <span>{{ $t(item.title) }}</span>
      </NuxtLink>
    </div>
  </div>
</template>
<script lang="ts">
import { onClickOutside } from "@vueuse/core";
import { defineComponent, type PropType } from "vue";
import type { DropDownList } from "~/model/dropdownlist";
export default defineComponent({
  props: {
    list: {
      type: Array as PropType<DropDownList[]>,
      required: true,
      default: [],
    },
    Class: String,
    loop: {
      type: Boolean,
      default: false,
    },
  },
  methods: {
    handleClick(item: DropDownList) {
      if (!item.route) {
      }
      if (item.action) {
        this.$emit(item.action);
      }

      if (this.loop) {
        this.$emit("action", item.action);
      }
      this.$emit("toggleDropdown");
    },
  },
  mounted() {
    onClickOutside(this.$refs.dropdownRef as HTMLElement, (event) => {
      if (!(event.target as HTMLElement).closest("[data-dropdown-toggle]")) {
        this.$emit("toggleDropdown");
      }
    });
  },
});
</script>
