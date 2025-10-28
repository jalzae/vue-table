<template>
  <div
    :class="
      isFlex
        ? 'flex gap-3 w-full items-center h-12'
        : 'flex flex-wrap items-center gap-2 py-1.5 rounded-md'
    "
    ref="customTextRef"
  >
    <!-- Operator select -->
    <div :class="isFlex ? 'relative w-full h-12' : 'flex items-center'">
      <WidgetSelectList
        v-model="selectedOperator"
        :list="operators"
        empty-label="All Values"
        :selectAll="false"
        :isSearch="false"
      />
    </div>

    <!-- Input fields -->
    <div
      v-if="needsValue"
      :class="
        isFlex
          ? 'relative w-full h-12 flex items-center gap-2'
          : 'flex items-center gap-2'
      "
    >
      <!-- Between shows 2 inputs -->
      <template v-if="selectedOperator.value === 'between'">
        <input
          :value="formattedMin"
          @input="handleMinInput"
          @focus="handleMinFocus"
          @blur="handleMinBlur"
          type="text"
          :placeholder="$t('Min')"
          class="bg-white font-medium rounded-sm border border-gray-300 p-1 focus:border-primary"
        />
        <span class="text-gray-500">{{ $t("And") }}</span>
        <input
          :value="formattedMax"
          @input="handleMaxInput"
          @focus="handleMaxFocus"
          @blur="handleMaxBlur"
          type="text"
          :placeholder="$t('Max')"
          class="bg-white font-medium rounded-sm border border-gray-300 p-1 focus:border-primary"
        />
      </template>

      <!-- Normal single input -->
      <input
        v-else
        :value="formattedSingle"
        @input="handleSingleInput"
        @focus="handleSingleFocus"
        @blur="handleSingleBlur"
        type="text"
        :placeholder="$t('Enter number')"
        class="bg-white font-medium rounded-sm border border-gray-300 p-1 focus:border-primary"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "NumberFilter",
  props: {
    modelValue: {
      type: Object,
      default: () => ({
        operator: { label: "Is equal to", value: "eq" },
        value: { single: "", min: "", max: "" },
      }),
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
        { label: "Is greater than", value: "gt" },
        { label: "Is greater than or equal to", value: "gte" },
        { label: "Is less than", value: "lt" },
        { label: "Is less than or equal to", value: "lte" },
        { label: "Is between", value: "between" },
        { label: "Is empty", value: "empty" },
        { label: "Has any value", value: "any" },
      ],
      selectedOperator: { label: "Is equal to", value: "eq" },
      value: { single: "", min: "", max: "" },
      displayValues: { single: "", min: "", max: "" },
      isEditing: { single: false, min: false, max: false },
      isInternalUpdate: false,
    };
  },
  computed: {
    needsValue() {
      return !["empty", "any"].includes(this.selectedOperator.value);
    },
    formattedMin() {
      return this.isEditing.min
        ? this.displayValues.min
        : this.formatNumber(this.value.min);
    },
    formattedMax() {
      return this.isEditing.max
        ? this.displayValues.max
        : this.formatNumber(this.value.max);
    },
    formattedSingle() {
      return this.isEditing.single
        ? this.displayValues.single
        : this.formatNumber(this.value.single);
    },
  },
  watch: {
    modelValue: {
      immediate: true,
      handler(val) {
        if (this.isInternalUpdate) return;

        if (
          val?.operator &&
          val.operator.value !== this.selectedOperator.value
        ) {
          this.selectedOperator = val.operator;
        }
        if (val?.value) {
          const hasChanges =
            val.value.single !== this.value.single ||
            val.value.min !== this.value.min ||
            val.value.max !== this.value.max;
          if (hasChanges) {
            this.value = { ...this.value, ...val.value };
          }
        }
      },
    },
    selectedOperator() {
      this.onOperatorChange();
      this.emitChange();
    },
    value: {
      deep: true,
      handler() {
        this.emitChange();
      },
    },
  },
  methods: {
    formatNumber(value: any) {
      if (value === "" || value === null || value === undefined) {
        return "";
      }
      const num = typeof value === "string" ? parseFloat(value) : value;
      if (isNaN(num)) return "";
      return num.toLocaleString("de-DE"); // German format uses dots as thousand separators
    },
    parseNumber(value: string) {
      if (!value) return "";
      // Remove dots (thousand separators) and replace comma with dot for decimal
      const cleaned = value.replace(/\./g, "").replace(",", ".");
      const num = parseFloat(cleaned);
      return isNaN(num) ? "" : num;
    },
    handleMinFocus(event: Event) {
      this.isEditing.min = true;
      const input = event.target as HTMLInputElement;
      this.displayValues.min = input.value.replace(/\./g, "");
    },
    handleMinInput(event: Event) {
      const input = event.target as HTMLInputElement;
      this.displayValues.min = input.value;
    },
    handleMinBlur(event: Event) {
      this.isEditing.min = false;
      const input = event.target as HTMLInputElement;
      const parsed = this.parseNumber(input.value);
      this.value.min = parsed;
      this.displayValues.min = "";
    },
    handleMaxFocus(event: Event) {
      this.isEditing.max = true;
      const input = event.target as HTMLInputElement;
      this.displayValues.max = input.value.replace(/\./g, "");
    },
    handleMaxInput(event: Event) {
      const input = event.target as HTMLInputElement;
      this.displayValues.max = input.value;
    },
    handleMaxBlur(event: Event) {
      this.isEditing.max = false;
      const input = event.target as HTMLInputElement;
      const parsed = this.parseNumber(input.value);
      this.value.max = parsed;
      this.displayValues.max = "";
    },
    handleSingleFocus(event: Event) {
      this.isEditing.single = true;
      const input = event.target as HTMLInputElement;
      this.displayValues.single = input.value.replace(/\./g, "");
    },
    handleSingleInput(event: Event) {
      const input = event.target as HTMLInputElement;
      this.displayValues.single = input.value;
    },
    handleSingleBlur(event: Event) {
      this.isEditing.single = false;
      const input = event.target as HTMLInputElement;
      const parsed = this.parseNumber(input.value);
      this.value.single = parsed;
      this.displayValues.single = "";
    },
    emitChange() {
      this.isInternalUpdate = true;
      this.$emit("update:modelValue", {
        operator: this.selectedOperator,
        value: this.value,
      });
      this.$emit("apply", {
        operator: this.selectedOperator,
        value: this.value,
      });
      this.$nextTick(() => {
        this.isInternalUpdate = false;
      });
    },
    onOperatorChange() {
      this.emitChange();
    },
  },
});
</script>

<style scoped>
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  /* display: none; <- Crashes Chrome on hover */
  -webkit-appearance: none;
  margin: 0; /* <-- Apparently some margin are still there even though it's hidden */
}

input[type="number"] {
  -moz-appearance: textfield; /* Firefox */
}
</style>
