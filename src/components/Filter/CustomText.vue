<template>
  <div
    :class="
      isFlex
        ? 'flex gap-3 w-full items-center h-12'
        : 'flex flex-wrap items-center gap-2 py-1.5 rounded-md'
    "
    ref="customTextRef"
  >
    <div :class="isFlex ? 'relative w-full' : 'flex items-center'">
      <WidgetSelectList
        v-model="selectedOperator"
        :list="operators"
        empty-label="All Values"
        :selectAll="false"
        :isSearch="false"
      />
    </div>
    <div
      v-if="needsValue"
      :class="
        isFlex
          ? 'relative w-full bg-white font-medium rounded-sm border border-gray-300'
          : 'bg-white font-medium rounded-sm border border-gray-300'
      "
      ref="dropdownRef"
    >
      <div class="relative text-sm px-1 py-1.5">
        <div
          @click="toggleDropdown"
          class="cursor-pointer flex justify-between items-center"
        >
          <div v-if="items.length === 0" class="flex-1">
            <span class="text-gray-500">{{ $t("All Values") }}</span>
          </div>
          <div
            v-else
            class="items-center flex flex-1 gap-1 overflow-hidden px-2"
          >
            <div
              v-for="item in visibleItems"
              :key="item"
              class="bg-gray-300 py-0.5 px-1 rounded-full flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>{{ item }}</span>
              <button
                @click.stop="removeTag(items.indexOf(item))"
                class="text-gray-500"
              >
                <WidgetIcon icon="x" class="w-3 h-3" />
              </button>
            </div>
            <div
              v-if="remainingCount > 0"
              class="bg-gray-300 text-sm font-bold rounded-full py-0.5 px-2 flex-shrink-0"
            >
              +{{ remainingCount }}
            </div>
          </div>
          <WidgetIcon
            @click.stop="toggleDropdown"
            :icon="isOpen ? 'chevronup' : 'chevrondown'"
            class="w-4 h-4 shrink-0"
          />
        </div>

        <div
          v-if="isOpen"
          class="absolute z-10 mt-2 top-full left-0 bg-white border border-gray-200 rounded-md shadow-lg w-max"
        >
          <FilterSelect
            @apply="apply"
            @fetch="$emit('fetch', $event)"
            :isSearch="true"
            :searchPlacholder="$t('All Values')"
            :list="list"
            :column="column"
            :modelValue="items"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import FilterSelect from "./Select.vue";
export default defineComponent({
  name: "AttributeFilter",
  components: { FilterSelect },
  props: {
    modelValue: {
      type: Object,
      default: () => ({ operator: "eq", value: "" }),
    },
    column: {
      type: String,
      default: "",
    },
    list: {
      type: Array,
      default: () => [],
    },
    isFlex: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      operators: [
        { label: "Is equal to", value: "eq" },
        { label: "Is not equal to", value: "neq" },
        { label: "Contains", value: "contains" },
        { label: "Does not contain", value: "ncontains" },
        /*{ label: "Does not start with", value: "nstart" },*/
        { type: "line" },
        { label: "Is empty", value: "empty" },
        { label: "Has any value", value: "any" },
      ],
      selectedOperator: { label: "Is equal to", value: "eq" },
      isOpen: false,
      items: [] as string[],
      isInternalUpdate: false,
    };
  },
  computed: {
    needsValue() {
      return !["empty", "any"].includes(this.selectedOperator.value);
    },
    visibleItems(): string[] {
      if (this.items.length === 0) {
        return [];
      }

      let totalLength = 0;
      const maxLength = 30;
      const visible: string[] = [];

      for (const item of this.items) {
        const itemLength = item.length;
        if (totalLength + itemLength > maxLength && visible.length > 0) {
          break;
        }
        visible.push(item);
        totalLength += itemLength;
      }

      return visible;
    },
    remainingCount(): number {
      return this.items.length - this.visibleItems.length;
    },
  },
  watch: {
    modelValue: {
      handler(newVal) {
        if (this.isInternalUpdate) return;

        if (newVal && typeof newVal === "object") {
          if (
            newVal.operator &&
            newVal.operator.value !== this.selectedOperator.value
          ) {
            this.selectedOperator = newVal.operator;
          }
          if (newVal.value && Array.isArray(newVal.value)) {
            const newItems = JSON.stringify(newVal.value);
            const currentItems = JSON.stringify(this.items);
            if (newItems !== currentItems) {
              this.items = [...newVal.value];
            }
          }
        }
      },
      immediate: true,
      deep: true,
    },
    selectedOperator() {
      this.onOperatorChange();
      this.emitChange();
    },
    items() {
      this.emitChange();
    },
  },
  methods: {
    emitChange() {
      this.isInternalUpdate = true;
      this.$emit("update:modelValue", {
        operator: this.selectedOperator,
        value: this.items,
      });
      this.$emit("apply", {
        operator: this.selectedOperator,
        value: this.items,
      });
      this.$nextTick(() => {
        this.isInternalUpdate = false;
      });
    },
    onOperatorChange() {
      if (!this.needsValue) {
        this.items = [];
      }
    },
    removeTag(index: number) {
      this.items.splice(index, 1);
      this.emitChange();
    },
    toggleDropdown() {
      this.isOpen = !this.isOpen;
    },
    apply(data: any) {
      // Replace items with incoming selection
      if (!data) {
        this.isOpen = false;
        return;
      }
      const incoming = Array.isArray(data) ? data : [data];
      this.items = [...incoming];
      this.emitChange();
      this.isOpen = false;
    },
    handleClickOutside(event: MouseEvent) {
      if (!this.isOpen) return;

      const dropdown = this.$refs.dropdownRef as HTMLElement;
      if (dropdown && !dropdown.contains(event.target as Node)) {
        this.isOpen = false;
      }
    },
  },
  mounted() {
    setTimeout(() => {
      document.addEventListener("click", this.handleClickOutside);
    });
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
  },
});
</script>
