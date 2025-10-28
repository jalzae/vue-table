<template>
  <div class="relative w-full" ref="dropdownRef">
    <button
      @click="toggleDropdown"
      :variant="variant"
      class="whitespace-nowrap rounded-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 text-gray-500 underline-offset-4 border h-9 relative flex items-center justify-between w-full p-2 bg-white"
      :class="classCustom ? classCustom : 'text-sm'"
    >
      <div class="flex justify-between overflow-hidden">
        <div v-if="modelValue.value === ''" class="px-2 truncate text-black">
          <span>{{ emptyLabel ? $t(emptyLabel) : "" }}</span>
        </div>
        <div
          v-else
          class="flex gap-1 pr-6 overflow-x-auto flex-nowrap scrollbar-hide"
        >
          <span :class="labelClass">{{
            modelValue.label ? $t(modelValue.label) : ""
          }}</span>
        </div>
      </div>
      <div v-if="isTrailing" class="right-3">
        <WidgetIcon
          :icon="isOpen ? 'chevronup' : 'chevrondown'"
          class="w-4 h-4 text-black"
        />
      </div>
    </button>

    <div
      v-if="isOpen && isTrailing"
      class="absolute z-10 mt-2 top-full left-0 bg-white border border-gray-200 rounded-md shadow-lg min-w-full"
    >
      <div v-if="isSearch" class="relative p-2 mb-2">
        <input
          type="text"
          :placeholder="searchPlacholder"
          class="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          v-model="searchQuery"
        />
        <WidgetIcon
          icon="search"
          class="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2"
        />
      </div>

      <div v-for="(option, index) in list" :key="index">
        <!-- Title -->
        <div
          v-if="option.type === 'title'"
          class="px-2 py-2 text-xs font-bold tracking-wide"
        >
          {{ option.label ? $t(option.label) : "" }}
        </div>

        <!-- Line -->
        <div
          v-else-if="option.type === 'line'"
          class="my-1 border-t border-gray-200"
        ></div>

        <!-- Item -->
        <div
          v-else
          @click="apply(option)"
          class="cursor-pointer p-2 text-sm whitespace-nowrap"
          :class="classHoverItem ? classHoverItem : 'hover:bg-gray-100'"
        >
          {{ option.label ? $t(option.label) : "" }}
        </div>
      </div>
    </div>
  </div>
  <div v-if="error" class="text-red-500 text-sm mt-1">
    {{ error }}
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
interface Option {
  label: string;
  value: string | number;
  type?: string;
}
export default defineComponent({
  name: "CustomDropdown",
  props: {
    modelValue: {
      type: Object as PropType<Option>,
        default: () => ({ label: "", value: "" }),
      required: true,
    },
    list: {
      type: Array as PropType<Option[]>,
      required: true,
    },
    emptyLabel: {
      type: String,
      default: "All Values",
    },
    selectAll: {
      type: Boolean,
      default: true,
    },
    isSearch: {
      type: Boolean,
      default: false,
    },
    actionApply: {
      type: String,
      default: "",
    },
    actionRemove: {
      type: String,
      default: "",
    },
    searchPlacholder: {
      type: String,
      default: "Search..",
    },
    classHoverItem: {
      type: String,
      default: "",
    },
    isTrailing: {
      type: Boolean,
      default: true,
    },
    variant: { type: String as any, default: "cancel" },
    classCustom: { type: String, default: "" },
    error: { type: [String, null], default: null },
    labelClass: { type: String, default: "" },
  },
  emits: ["update:modelValue", "actionApply", "actionRemove", "fetch"],
  data() {
    return {
      isOpen: false,
      searchQuery: "",
      debounceTimeout: null,
    };
  },
  methods: {
    toggleDropdown() {
      this.isOpen = !this.isOpen;
    },
    apply(option: Option) {
      this.$emit("update:modelValue", {...option});
      this.$emit("actionApply", option);
      this.isOpen = false;
    },
    debounceSearch() {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = setTimeout(() => {
        this.$emit("fetch", this.searchQuery);
      }, 500);
    },
    handleClickOutside(event: MouseEvent) {
      const dropdown = this.$refs.dropdownRef as HTMLElement;
      if (dropdown && !dropdown.contains(event.target as Node)) {
        this.isOpen = false;
      }
    },
  },
  mounted() {
    document.addEventListener("click", this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
  },
  watch: {
    searchQuery() {
      this.debounceSearch();
    },
  },
});
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.scrollbar-hide {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
</style>
