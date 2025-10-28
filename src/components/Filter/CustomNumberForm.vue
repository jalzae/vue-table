<template>
  <div
    :class="
      isFlex
        ? 'flex gap-1 w-full items-center h-8'
        : 'flex flex-wrap items-center gap-2 py-1.5 rounded-md'
    "
    ref="customTextRef"
  >
    <!-- Operator select -->
    <div :class="isFlex ? 'relative w-full' : 'flex items-center'">
      <WidgetSelectList
        v-model="selectedOperator"
        :list="operators"
        empty-label="All Values"
        :selectAll="false"
        :isSearch="false"
        classCustom="h-[42px] items-center"
        labelClass="text-black"
        @update:modelValue="onOperatorChange"
      />
    </div>

    <!-- Input fields -->
    <div
      v-if="checkNeedsValue()"
      :class="
        isFlex
          ? 'relative w-full h-[42px] flex items-center gap-2'
          : 'flex items-center gap-2'
      "
    >
      <!-- Between shows 2 inputs -->
      <template v-if="selectedOperator.value === 'between'">
        <input
          :value="getFormattedMin()"
          @input="handleMinInput"
          @focus="handleMinFocus"
          @blur="handleMinBlur"
          type="text"
          :placeholder="$t('Min')"
          class="bg-white font-medium rounded-md border border-gray-300 px-3 h-[42px] text-sm focus:border-primary focus:outline-none"
        />
        <span class="text-gray-500">{{ $t("And") }}</span>
        <input
          :value="getFormattedMax()"
          @input="handleMaxInput"
          @focus="handleMaxFocus"
          @blur="handleMaxBlur"
          type="text"
          :placeholder="$t('Max')"
          class="bg-white font-medium rounded-md border border-gray-300 px-3 h-[42px] text-sm focus:border-primary focus:outline-none"
        />
      </template>

      <!-- Normal single input -->
      <input
        v-else
        :value="getFormattedSingle()"
        @input="handleSingleInput"
        @focus="handleSingleFocus"
        @blur="handleSingleBlur"
        type="text"
        :placeholder="$t('Enter number')"
        class="bg-white font-medium rounded-md border border-gray-300 px-3 h-[42px] text-sm focus:border-primary focus:outline-none"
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
    };
  },
  watch: {
    modelValue: {
      immediate: true,
      handler(val) {
        if (val?.operator) this.selectedOperator = val.operator;
        if (val?.value) this.value = { ...this.value, ...val.value };
      },
    },
  },
  methods: {
    checkNeedsValue() {
      return !["empty", "any"].includes(this.selectedOperator.value);
    },
    getFormattedMin() {
      return this.isEditing.min
        ? this.displayValues.min
        : this.formatNumber(this.value.min);
    },
    getFormattedMax() {
      return this.isEditing.max
        ? this.displayValues.max
        : this.formatNumber(this.value.max);
    },
    getFormattedSingle() {
      return this.isEditing.single
        ? this.displayValues.single
        : this.formatNumber(this.value.single);
    },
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
      this.emitChange();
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
      this.emitChange();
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
      this.emitChange();
    },
    emitChange() {
      this.$emit("update:modelValue", {
        operator: this.selectedOperator,
        value: this.value,
      });
      this.$emit("apply", {
        operator: this.selectedOperator,
        value: this.value,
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
