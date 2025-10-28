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
        classCustom="h-[42px] items-center"
        labelClass="text-black"
        @update:modelValue="(val) => onOperatorChange(val)"
      />
    </div>

    <div
      v-if="!['empty', 'any'].includes(selectedOperator.value)"
      :class="
        isFlex
          ? 'relative w-full bg-white font-medium rounded-sm border border-gray-300'
          : 'bg-white font-medium rounded-sm border border-gray-300'
      "
    >
      <div class="relative text-sm px-1 py-1.5 h-[42px] items-center">
        <div
          @click="toggleDropdown"
          class="cursor-pointer flex justify-between items-center"
        >
          <div v-if="items.length === 0" class="flex-1 items-center ml-2">
            <span class="text-gray-500">{{ $t("All Values") }}</span>
          </div>
          <div
            v-else
            class="items-center flex flex-1 gap-1 overflow-x-auto px-2"
          >
            <div
              v-for="(item, i) in items"
              :key="item"
              class="bg-gray-300 py-0.5 px-1 rounded-full flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>{{ item }}</span>
              <button @click="removeTag(i)" class="text-gray-500">
                <WidgetIcon icon="x" class="w-3 h-3" />
              </button>
            </div>
          </div>
          <WidgetIcon
            @click.stop="toggleDropdown"
            :icon="isOpen ? 'chevronup' : 'chevrondown'"
            class="shrink-0"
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
            :searchPlacholder="$t('Search')"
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
        { type: "line" },
        { label: "Is empty", value: "empty" },
        { label: "Has any value", value: "any" },
      ],
      selectedOperator: { label: "Is equal to", value: "eq" },
      isOpen: false,
      items: [] as string[],
      isInitialized: false,
    };
  },
  watch: {
    modelValue: {
      handler(newVal) {
        if (!this.isInitialized) {
          this.syncFromModelValue(newVal);
          this.isInitialized = true;
        }
      },
      immediate: true,
    },
  },
  methods: {
    syncFromModelValue(newVal: any) {
      if (newVal && newVal.value && Array.isArray(newVal.value)) {
        this.items = [...newVal.value];
      }
      if (newVal && newVal.operator) {
        const operator = this.operators.find(
          (op) =>
            op.value === newVal.operator.value || op.value === newVal.operator
        );
        if (operator) {
          this.selectedOperator = operator;
        }
      }
    },
    emitChange() {
      /*this.$emit("update:modelValue", {
        operator: this.selectedOperator,
        value: this.items,
      });*/
      this.$emit("apply", {
        operator: this.selectedOperator,
        value: this.items,
      });
    },
    onOperatorChange(newVal: any) {
       console.log('[CustomText] onOperatorChange fired:', newVal);
      this.selectedOperator = newVal;
      const needsValue = !["empty", "any"].includes(
        this.selectedOperator.value
      );
      console.log('needs value ',needsValue);
      console.log('select operator ',this.selectedOperator);
      if (!needsValue) {
        this.items = [];
      }
      this.emitChange();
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
      const customText = this.$refs.customTextRef as HTMLElement;
      if (customText && !customText.contains(event.target as Node)) {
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
