<template>
  <div
    :class="
      isFlex
        ? 'flex gap-2 mt-4 w-full justify-between'
        : 'bg-white rounded-lg shadow-lg p-4 w-96'
    "
  >
    <div class="mb-4">
      <div class="relative">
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
          @blur="onBlur('min')"
          @focus="showUnformatted('min')"
          :class="[
            'w-full pr-10 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-1 pl-4',
            hasMinValidationError
              ? 'border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:ring-primary',
          ]"
        />
        <span
          v-if="currencySymbol"
          class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-700 text-sm"
        >
          {{ $t(currencySymbol) }}
        </span>
      </div>
      <p v-if="hasMinValidationError" class="text-red-500 text-sm mt-1">
        {{ $t("Minimum amount must be less than maximum amount.") }}
      </p>
    </div>

    <div class="mb-4">
      <div class="relative">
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
          @blur="onBlur('max')"
          @focus="showUnformatted('max')"
          :class="[
            'w-full pr-10 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-1 pl-4',
            hasMaxValidationError
              ? 'border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:ring-primary',
          ]"
        />
        <span
          v-if="currencySymbol"
          class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-700 text-sm"
        >
          {{ $t(currencySymbol) }}
        </span>
      </div>
      <p v-if="hasMaxValidationError" class="text-red-500 text-sm mt-1">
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
  name: "AmountFilter",
  props: {
    currencySymbol: { type: String, default: "€" },
    initialMinAmount: { type: Number, default: null },
    initialMaxAmount: { type: Number, default: null },
    decimalPlaces: { type: Number, default: 2 },
    isFlex: { type: Boolean, default: false },
    column: { type: String },
  },

  data() {
    return {
      internalMinAmount: "",
      internalMaxAmount: "",
      numericMinAmount: null,
      numericMaxAmount: null,
      hasMinValidationError: false,
      hasMaxValidationError: false,
    };
  },

  mounted() {
    // use local variables instead of directly modifying props
    let min = this.initialMinAmount;
    let max = this.initialMaxAmount;

    // Ensure defaults if one side is null
    if (max !== null && min === null) min = null;
    if (min !== null && max === null) max = null;

    // Apply formatted values
    if (min !== null) this.internalMinAmount = this.formatNumber(min);
    if (max !== null) this.internalMaxAmount = this.formatNumber(max);

    this.numericMinAmount = min;
    this.numericMaxAmount = max;
  },

  methods: {
    formatNumber(num) {
      if (num == null) return "";
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    },

    parseFormattedValue(value: string): number | null {
      if (!value) return null;
      const normalized = value.replace(/\./g, "").replace(",", ".");
      const parsed = parseFloat(normalized);
      return isNaN(parsed) ? null : parsed;
    },

    formatCurrency(type: "min" | "max") {
      const ref = type === "min" ? "internalMinAmount" : "internalMaxAmount";
      const numRef = type === "min" ? "numericMinAmount" : "numericMaxAmount";

      let raw = (this[ref] || "").replace(/\./g, "").replace(",", ".");
      raw = raw.replace(/[^\d.]/g, "");

      if (raw === "") {
        this[numRef] = null;
        return;
      }

      const parsed = parseFloat(raw);
      this[numRef] = isNaN(parsed) ? null : parsed;
      this[ref] = raw;
    },

    showUnformatted(type: "min" | "max") {
      const num =
        type === "min" ? this.numericMinAmount : this.numericMaxAmount;
      if (num != null) {
        this[type === "min" ? "internalMinAmount" : "internalMaxAmount"] =
          num.toString();
      }
    },

    onBlur(type: "min" | "max") {
      const ref = type === "min" ? "internalMinAmount" : "internalMaxAmount";
      const numRef = type === "min" ? "numericMinAmount" : "numericMaxAmount";
      const val = this.parseFormattedValue(this[ref]);
      this[numRef] = val;
      this[ref] =
        val !== null ? this.formatNumber(Number(val)) : this.formatNumber(0);

      if (this.isFlex) this.validateMinMax();
    },

    validateMinMax() {
      const min = this.numericMinAmount ?? 0;
      const max = this.numericMaxAmount ?? 0;

      this.hasMinValidationError = false;
      this.hasMaxValidationError = false;

      if (min > max && (min !== 0 || max !== 0)) {
        this.hasMinValidationError = true;
        this.hasMaxValidationError = true;
        return false;
      }

      return true;
    },

    applyAmounts() {
      if (this.isFlex && this.currencySymbol == "€") {
        if (!this.validateMinMax()) return;
      }

      const min = this.numericMinAmount ?? null;
      const max = this.numericMaxAmount ?? null;

      if (min != null && max != null && min > max) {
        if (!this.validateMinMax()) return;
      }

      this.$emit("apply", {
        min,
        max,
        minFormat: this.formatNumber(min),
        maxFormat: this.formatNumber(max),
        value: this.currencySymbol,
      });
    },
  },
});
</script>
