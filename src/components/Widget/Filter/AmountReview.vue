<template>
  <div
    :class="
      isFlex
        ? 'flex gap-2 w-full justify-beetwen'
        : 'bg-white rounded-lg shadow-lg p-4 w-96'
    "
  >
    <div :class="isFlex ? 'relative' : 'mb-4'">
      <div class="relative">
        <span
          v-if="internalMinAmount && !isMinFocused"
          class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
        >
          {{ $t("Min:") }}
        </span>
        <input
          type="text"
          id="minAmount"
          v-model="internalMinAmount"
          :placeholder="
            currencySymbol === '€' || currencySymbol === ''
              ? $t('Min Amount')
              : $t('Min')
          "
          @input="formatCurrency('min')"
          @blur="handleBlur('min')"
          @focus="isMinFocused = true"
          :class="[
            'w-full h-[42px] px-4 border rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2',
            hasMinValidationError
              ? 'border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:ring-blue-500',
            internalMinAmount && !isMinFocused ? 'pl-14' : '',
            currencySymbol ? 'pr-12' : '',
          ]"
        />
        <span
          v-if="currencySymbol && internalMinAmount"
          class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
        >
          {{ currencySymbol }}
        </span>
      </div>
      <p
        v-if="hasMinValidationError"
        :class="
          isFlex
            ? 'absolute top-full left-0 text-red-500 text-xs mt-0.5'
            : 'text-red-500 text-sm mt-1'
        "
      >
        {{ $t("Minimum amount must be less than maximum amount.") }}
      </p>
    </div>

    <div :class="isFlex ? 'relative' : 'mb-4'">
      <div class="relative">
        <span
          v-if="internalMaxAmount && !isMaxFocused"
          class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
        >
          {{ $t("Max:") }}
        </span>
        <input
          type="text"
          id="maxAmount"
          v-model="internalMaxAmount"
          :placeholder="
            currencySymbol === '€' || currencySymbol === ''
              ? $t('Max Amount')
              : $t('Max')
          "
          @input="formatCurrency('max')"
          @blur="handleBlur('max')"
          @focus="isMaxFocused = true"
          :class="[
            'w-full h-[42px] px-4 border rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2',
            hasMaxValidationError
              ? 'border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:ring-blue-500',
            internalMaxAmount && !isMaxFocused ? 'pl-14' : '',
            currencySymbol ? 'pr-12' : '',
          ]"
        />
        <span
          v-if="currencySymbol && internalMaxAmount"
          class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
        >
          {{ currencySymbol }}
        </span>
      </div>
      <p
        v-if="hasMaxValidationError"
        :class="
          isFlex
            ? 'absolute top-full left-0 text-red-500 text-xs mt-0.5'
            : 'text-red-500 text-sm mt-1'
        "
      >
        {{ $t("Maximum amount must be greater than minimum amount.") }}
      </p>
    </div>

    <div v-if="!isFlex" class="flex justify-end">
      <button
        @click="applyAmounts"
        class="bg-pink-100 text-[#AD5160] px-4 py-2 rounded-lg font-semibold hover:bg-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-300"
      >
        {{ $t("Apply") }}
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "AmountReview",

  props: {
    initialMinAmount: { type: Number, default: null },
    initialMaxAmount: { type: Number, default: null },
    decimalPlaces: { type: Number, default: 0 },
    placeholderMin: { type: String, default: "0.00" },
    placeholderMax: { type: String, default: "0.00" },
    isFlex: { type: Boolean, default: false },
    currencySymbol: { type: String, default: "" },
  },

  data() {
    return {
      internalMinAmount:
        this.initialMinAmount !== null
          ? this.formatInitialValue(this.initialMinAmount)
          : "",
      internalMaxAmount:
        this.initialMaxAmount !== null
          ? this.formatInitialValue(this.initialMaxAmount)
          : "",
      numericMinAmount: this.initialMinAmount,
      numericMaxAmount: this.initialMaxAmount,
      isMinFocused: false,
      isMaxFocused: false,
      hasMinValidationError: false,
      hasMaxValidationError: false,
    };
  },

  watch: {
    initialMinAmount(newVal) {
      if (newVal !== null) {
        this.internalMinAmount = this.formatInitialValue(newVal);
        this.numericMinAmount = newVal;
      } else {
        this.internalMinAmount = "";
        this.numericMinAmount = null;
      }
    },
    initialMaxAmount(newVal) {
      if (newVal !== null) {
        this.internalMaxAmount = this.formatInitialValue(newVal);
        this.numericMaxAmount = newVal;
      } else {
        this.internalMaxAmount = "";
        this.numericMaxAmount = null;
      }
    },
  },

  methods: {
    formatInitialValue(value: number): string {
      const [integer, decimals] = value.toFixed(this.decimalPlaces).split(".");
      const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      return this.decimalPlaces > 0
        ? `${formattedInteger},${decimals}`
        : formattedInteger;
    },

    formatWithThousandSeparators(value: number): string {
      const [integer, decimals] = value.toFixed(this.decimalPlaces).split(".");
      const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      return this.decimalPlaces > 0
        ? `${formattedInteger},${decimals}`
        : formattedInteger;
    },

    parseFormattedValue(value: string): number | null {
      const normalized = value.replace(/\./g, "").replace(",", ".");
      const parsed = parseFloat(normalized);
      return isNaN(parsed) ? null : parsed;
    },

    handleBlur(type: "min" | "max") {
      if (type === "min") {
        this.isMinFocused = false;
      } else {
        this.isMaxFocused = false;
      }
      this.formatOnBlur(type);

      // Auto-apply in flex mode when there's no Apply button
      if (this.isFlex) {
        this.applyAmounts();
      }
    },

    formatOnBlur(type: "min" | "max") {
      let valueRef =
        type === "min" ? this.internalMinAmount : this.internalMaxAmount;
      let numericRef = type === "min" ? "numericMinAmount" : "numericMaxAmount";

      if (valueRef) {
        const parsed = this.parseFormattedValue(valueRef);
        this[numericRef] = parsed;

        this[type === "min" ? "internalMinAmount" : "internalMaxAmount"] =
          parsed !== null ? this.formatWithThousandSeparators(parsed) : "";

        this.validateMinMax();
      }
    },

    formatNumber(num: number): string {
      const parts = num.toFixed(this.decimalPlaces).split(".");
      const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      return this.decimalPlaces > 0
        ? `${integerPart},${parts[1]}`
        : integerPart;
    },

    validateMinMax() {
      const min = this.numericMinAmount;
      const max = this.numericMaxAmount;

      if (min !== null && max !== null && min > max) {
        this.hasMinValidationError = true;
        this.hasMaxValidationError = true;
        return false;
      }

      this.hasMinValidationError = false;
      this.hasMaxValidationError = false;
      return true;
    },

    formatCurrency(type: "min" | "max") {
      let valueRef =
        type === "min" ? this.internalMinAmount : this.internalMaxAmount;
      let numericRef = type === "min" ? "numericMinAmount" : "numericMaxAmount";

      let raw = valueRef.replace(/[^\d.,]/g, "");

      raw = raw.replace(/,/g, "");
      const parts = raw.split(".");
      if (parts.length > 2) raw = parts[0] + "." + parts.slice(1).join("");
      const [int, dec] = raw.split(".");
      raw = int + (dec ? "." + dec.slice(0, this.decimalPlaces) : "");

      this[type === "min" ? "internalMinAmount" : "internalMaxAmount"] = raw;
      this[numericRef] = parseFloat(raw) || null;

      this.validateMinMax();
    },

    removeFormat(str: any): number {
      if (typeof str === "number") return str;
      const numStr: string = str
        .toString()
        .replace(/\./g, "")
        .replace(/,/g, ".");
      return parseFloat(numStr);
    },

    applyAmounts() {
      const min = this.numericMinAmount;
      const max = this.numericMaxAmount;

      // Validate before applying
      if (!this.validateMinMax()) {
        return;
      }

      if (min === null && max === null) {
        return;
      }

      let value = "";

      this.$emit("apply", {
        min: this.numericMinAmount,
        max: this.numericMaxAmount,
        minFormat: min !== null ? this.formatNumber(min) : "",
        maxFormat: max !== null ? this.formatNumber(max) : "",
        value,
      });
    },
  },
});
</script>
