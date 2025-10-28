<template>
  <div :class="isFlex ? 'flex gap-2 mt-4 w-full justify-beetwen' : 'bg-white rounded-lg shadow-lg p-4 w-96'">
    <div class="mb-4">
      <div class="relative">
        <input type="text" id="minAmount" v-model="internalMinAmount"
          :placeholder="$t('Min')" @input="formatCurrency('min')"
          @blur="formatOnBlur('min')" @change="applyAmounts"
          class="w-full pr-10 py-2 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 pl-4" />
      </div>
    </div>

    <div class="mb-4">
      <div class="relative">
        <input type="text" id="maxAmount" v-model="internalMaxAmount"
          :placeholder="$t('Max')" @input="formatCurrency('max')"
          @blur="formatOnBlur('max')" @change="applyAmounts"
          class="w-full pr-10 py-2 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 pl-4" />
      </div>
    </div>

    <div v-if="!isFlex" class="flex justify-end">
      <button @click="applyAmounts"
        class="bg-pink-100 text-[#AD5160] px-4 py-2 rounded-lg font-semibold hover:bg-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-300">
        {{ $t('Apply') }}
      </button>
    </div>
  </div>
</template>

<script lang="ts">
export default {
  name: "AmountInput",

  props: {
    initialMinAmount: { type: Number, default: null },
    initialMaxAmount: { type: Number, default: null },
    decimalPlaces: { type: Number, default: 2 },
    placeholderMin: { type: String, default: "0.00" },
    placeholderMax: { type: String, default: "0.00" },
    isFlex: { type: Boolean, default: false },
  },

  data() {
    return {
      internalMinAmount:
        this.initialMinAmount !== null
          ? this.initialMinAmount.toFixed(this.decimalPlaces)
          : "",
      internalMaxAmount:
        this.initialMaxAmount !== null
          ? this.initialMaxAmount.toFixed(this.decimalPlaces)
          : "",
      numericMinAmount: this.initialMinAmount,
      numericMaxAmount: this.initialMaxAmount,
    };
  },

  watch: {
    initialMinAmount(newVal) {
      if (newVal !== null) {
        this.internalMinAmount = newVal.toFixed(this.decimalPlaces);
        this.numericMinAmount = newVal;
      } else {
        this.internalMinAmount = "";
        this.numericMinAmount = null;
      }
    },
    initialMaxAmount(newVal) {
      if (newVal !== null) {
        this.internalMaxAmount = newVal.toFixed(this.decimalPlaces);
        this.numericMaxAmount = newVal;
      } else {
        this.internalMaxAmount = "";
        this.numericMaxAmount = null;
      }
    },
  },

  methods: {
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

    formatOnBlur(type: "min" | "max") {
      let valueRef =
        type === "min" ? this.internalMinAmount : this.internalMaxAmount;
      let numericRef =
        type === "min" ? "numericMinAmount" : "numericMaxAmount";

      if (valueRef) { 
        const raw = valueRef.replace(/,/g, "");
        this[numericRef] = this.formatNumber(parseInt(raw)) || null;
        this[type === "min" ? "internalMinAmount" : "internalMaxAmount"] =
          this[numericRef] !== null ? this[numericRef].toString() : "";
      }
    },

    formatNumber(num: number): string {
      const numStr: string = num.toString();
      return numStr.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    },

    formatCurrency(type: "min" | "max") {
      let valueRef =
        type === "min" ? this.internalMinAmount : this.internalMaxAmount;
      let numericRef =
        type === "min" ? "numericMinAmount" : "numericMaxAmount";

      let raw = valueRef.replace(/[^\d.,]/g, "");

      raw = raw.replace(/,/g, "");
      const parts = raw.split(".");
      if (parts.length > 2) raw = parts[0] + "." + parts.slice(1).join("");
      const [int, dec] = raw.split(".");
      raw = int + (dec ? "." + dec.slice(0, this.decimalPlaces) : "");

      this[type === "min" ? "internalMinAmount" : "internalMaxAmount"] = raw;
      this[numericRef] = parseFloat(raw) || null;
    },

    removeFormat(str: any): number {
      const numStr: string = str.replace(/./g, "");
      return parseFloat(numStr);
    },

    applyAmounts() {
      if (this.numericMinAmount === null || this.numericMaxAmount === null) {
        return;
      }

      const min = this.removeFormat(this.numericMinAmount);
      const max = this.removeFormat(this.numericMaxAmount);

      if (min > max) {
        alert("Min amount cannot be greater than Max amount.");
        return;
      }

      let value = "";

      this.$emit("apply", {
        min: this.numericMinAmount,
        max: this.numericMaxAmount,
        minFormat: this.formatNumber(this.numericMinAmount),
        maxFormat: this.formatNumber(this.numericMaxAmount),
        value,
      });
    },
  },
};
</script>
