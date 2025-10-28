<template>
  <div class="relative w-full select-list-form-wrapper">
    <button @click="toggleDropdown" :variant="variant"
      :class="[classCustom, ringClass, 'whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 underline-offset-4 border h-9 relative flex items-center justify-between w-full p-2 bg-white']"
      :aria-expanded="isOpen">
      <div class="flex justify-between overflow-hidden px-2 truncate">
        <!-- single span yang menampilkan placeholder / label -->
        <span :class="!hasValue ? 'text-gray-400' : 'text-black'">
          {{ displayText }}
        </span>
      </div>

      <div v-if="isTrailing" class="right-3">
        <WidgetIcon :icon="isOpen ? 'chevronup' : 'chevrondown'" class="w-4 h-4 text-black" />
      </div>
    </button>

    <div v-if="isOpen && isTrailing"
      class="absolute z-10 mt-2 top-full left-0 bg-white border border-gray-200 rounded-md shadow-lg min-w-full"
     >
      <div v-if="isSearch" class="relative p-2 mb-2">
        <input type="text" :placeholder="searchPlacholder"
          class="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary"
          v-model="searchQuery" />
        <WidgetIcon icon="search" class="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
      </div>

      <div v-for="(option, index) in list" :key="index">
        <!-- Title -->
        <div v-if="option.type === 'title'" class="px-2 py-2 text-xs font-bold tracking-wide">
          {{ option[display] ? $t(option[display]) : '' }}
        </div>

        <!-- Line -->
        <div v-else-if="option.type === 'line'" class="my-1 border-t border-gray-200"></div>

        <!-- Item -->
        <div v-else @click="apply(option)" class="cursor-pointer p-2 text-sm whitespace-nowrap"
          :class="classHoverItem ? classHoverItem : 'hover:bg-gray-100'">
          {{ option[display] ? $t(option[display]) : '' }}
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

interface Option {
  label?: string;
  value?: string | number;
  type?: string;
  [k: string]: any;
}

export default defineComponent({
  name: "CustomDropdown",
  props: {
    modelValue: {
      type: Object as PropType<Option | null>,
      required: false,
      default: null,
    },
    list: {
      type: Array as PropType<Option[]>,
      required: true,
    },
    display: {
      type: String,
      default: "label",
    },
    value: {
      type: String,
      default: "value",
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
    hidePlaceholder: {
      type: Boolean,
      default: false,
    },
    variant: { type: String as any, default: "cancel" },
    classCustom: { type: String, default: "" },
  },
  emits: ["update:modelValue", "actionApply", "actionRemove", "fetch"],
  data() {
    return {
      isOpen: false,
      searchQuery: "",
      debounceTimeout: null as any,
    };
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleClickOutside);
  },
  mounted() {
    document.addEventListener('click', this.handleClickOutside);
  },
  computed: {
    // apakah ada nilai terpilih
    hasValue(): boolean {
      const mv = this.modelValue;

      // kalau null / undefined → belum ada value
      if (mv === null || mv === undefined) return false;

      // kalau boolean → selalu dianggap ada value
      if (typeof mv === "boolean") return true;

      // kalau object: cek properti value atau display
      if (typeof mv === "object") {
        const val = mv.value ?? mv[this.display];
        return val !== undefined && val !== null && String(val) !== "";
      }

      // selain itu (string, number, dsb.)
      return String(mv) !== "";
    },
    // teks yang ditampilkan (placeholder atau nilai)
    displayText(): string {
      if (!this.hasValue) {
        return this.emptyLabel
          ? (this.$t(this.emptyLabel) as string)
          : (this.$t("Choose Option") as string);


      }

      const mv = this.modelValue;

      // boolean
      if (typeof mv === "boolean") {
        return mv ? this.$t("Yes") as string : this.$t("No") as string;
      }

      // string/number → cari option yang cocok
      if (typeof mv === "string" || typeof mv === "number") {
        const match = this.list.find(o => o[this.value] === mv);
        return match
          ? (this.$t(String(match[this.display] ?? match.label ?? match.value ?? "")) as string)
          : String(mv);
      }

      return "";
    },

    // class ring dengan prioritas: buka dropdown -> ring-primary, else jika ada value -> ring-black
    ringClass(): string {
      if (this.isOpen) return "ring-1 ring-primary focus:ring-1 focus:ring-primary";
      if (this.hasValue) return "ring-1 ring-black";
      return "";
    },
  },
  methods: {
    toggleDropdown() {
      this.isOpen = !this.isOpen;
    },
    apply(option: Option) {
      this.$emit("update:modelValue", option[this.value]);
      this.$emit("actionApply", option);
      this.isOpen = false;
    },
    debounceSearch() {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = setTimeout(() => {
        this.$emit("fetch", this.searchQuery);
      }, 500);
    },
    handleClickOutside(event: Event) {
      // Close dropdown when clicking outside
      const target = event.target as HTMLElement;
      if (!target.closest('.select-list-form-wrapper') && this.isOpen) {
        this.isOpen = false;
      }
    },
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
