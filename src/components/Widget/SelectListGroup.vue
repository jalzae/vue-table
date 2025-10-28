<template>
  <div class="relative w-full" :class="classHeader" ref="dropdownRef">
    <button
      @click="toggleDropdown"
      :variant="variant"
      class="whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 text-gray-500 underline-offset-4 border h-9 relative flex items-center justify-between w-full p-2 bg-white"
      :class="classCustom"
    >
      <div class="flex justify-between overflow-hidden">
        <div
          v-if="!modelValue || modelValue.value === ''"
          class="px-2 truncate text-black"
        >
          <span>{{ emptyLabel ? $t(emptyLabel) : "" }}</span>
        </div>
        <div
          v-else
          class="flex gap-1 pr-6 overflow-x-auto flex-nowrap scrollbar-hide"
        >
          <span>{{ modelValue.label ? $t(modelValue.label) : "" }}</span>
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

      <div v-for="(entry, idx) in displayList" :key="idx">
        <!-- Group title (non clickable) -->
        <div
          v-if="entry.type === 'title'"
          class="px-2 py-2 text-sm font-semibold tracking-wide text-gray-400"
        >
          {{ entry.label ? $t(entry.label) : "" }}
        </div>

        <!-- Separator line between groups -->
        <div
          v-else-if="entry.type === 'line'"
          class="my-1 border-t border-gray-300"
        ></div>

        <!-- Item -->
        <div
          v-else
          @click="apply(entry.payload)"
          class="cursor-pointer p-2 text-sm whitespace-nowrap"
          :class="classHoverItem ? classHoverItem : 'hover:bg-gray-100'"
        >
          {{ entry.label ? $t(entry.label) : "" }}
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

type ItemOption = { label: string; value: string | number; [k: string]: any };
type GroupOption = { label: string; items: ItemOption[] };

type InputList = Array<ItemOption | GroupOption>;

type ProcessedEntry =
  | { type: "title"; label: string }
  | { type: "line" }
  | { type: "item"; label: string; payload: ItemOption };

export default defineComponent({
  name: "CustomDropdown",
  props: {
    modelValue: {
      type: Object as PropType<ItemOption | null>,
      default: () => ({ label: "", value: "" }),
    },
    list: {
      type: Array as PropType<InputList>,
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
    classHeader: { type: String, default: "" },
    error: { type: [String, null] as PropType<string | null>, default: null },
  },
  emits: ["update:modelValue", "actionApply", "actionRemove", "fetch"],
  data() {
    return {
      isOpen: false,
      searchQuery: "",
      debounceTimeout: null as any,
    };
  },
  computed: {
    // Convert input list (grouped or flat) into a uniform processed list for rendering
    processedList(): ProcessedEntry[] {
      const out: ProcessedEntry[] = [];
      const input = this.list || [];

      // detect grouped: element has 'items' array
      for (let i = 0; i < input.length; i++) {
        const el: any = input[i];
        if (el && Array.isArray(el.items)) {
          // group
          out.push({ type: "title", label: el.label || "" });
          for (const it of el.items) {
            out.push({ type: "item", label: it.label, payload: it });
          }
          // add separator line between groups except last
          if (i !== input.length - 1) out.push({ type: "line" });
        } else {
          // flat item
          out.push({ type: "item", label: el.label, payload: el });
        }
      }

      return out;
    },

    // If the user is searching locally, filter processedList (keeps titles when they have matches)
    displayList(): ProcessedEntry[] {
      const q = (this.searchQuery || "").toString().trim().toLowerCase();
      if (!this.isSearch || !q) return this.processedList;

      // We will build a new display list: include group title + matched items + line
      const res: ProcessedEntry[] = [];
      // iterate original group-aware list (not processedList) to preserve group titles
      for (const el of this.list as InputList) {
        if (el && Array.isArray((el as GroupOption).items)) {
          const group = el as GroupOption;
          const matchedItems = group.items.filter((it) =>
            (it.label || "").toString().toLowerCase().includes(q)
          );
          if (matchedItems.length > 0) {
            res.push({ type: "title", label: group.label });
            for (const it of matchedItems) {
              res.push({ type: "item", label: it.label, payload: it });
            }
            res.push({ type: "line" });
          }
        } else {
          const item = el as ItemOption;
          if ((item.label || "").toString().toLowerCase().includes(q)) {
            res.push({ type: "item", label: item.label, payload: item });
          }
        }
      }

      // remove trailing line if exists
      if (res.length && res[res.length - 1].type === "line") res.pop();

      return res;
    },
  },
  methods: {
    toggleDropdown() {
      this.isOpen = !this.isOpen;
    },
    apply(option: ItemOption | null) {
      if (!option) return;
      // emit selected option
      this.$emit("update:modelValue", option);
      this.$emit("actionApply", option);
      this.isOpen = false;
    },
    debounceSearch() {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = setTimeout(() => {
        // still emit fetch for server side search (keeps backward compat)
        this.$emit("fetch", this.searchQuery);
      }, 500);
    },
    handleClickOutside(event: MouseEvent) {
      const dropdown = this.$refs.dropdownRef as HTMLElement | undefined;
      if (dropdown && !dropdown.contains(event.target as Node)) {
        this.isOpen = false;
      }
    },
  },
  mounted() {
    // attach outside click listener (kept simple)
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
