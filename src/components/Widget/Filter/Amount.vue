<template>
  <div class="flex gap-2 mt-4 w-full justify-between p-4 bg-white rounded-lg">
    <div class="flex-1">
      <input
        type="number"
        v-model.number="minAmount"
        :placeholder="$t('Min Amount')"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
      />
    </div>

    <div class="flex-1">
      <input
        type="number"
        v-model.number="maxAmount"
        :placeholder="$t('Max Amount')"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
      />
    </div>

    <div class="flex gap-2">
      <button
        @click="applyFilter"
        class="bg-pink-100 text-[#AD5160] px-4 py-2 rounded-lg font-semibold hover:bg-pink-200"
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
    initialMinAmount: {
      type: Number,
      default: null,
    },
    initialMaxAmount: {
      type: Number,
      default: null,
    },
    currencySymbol: {
      type: String,
      default: "€",
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      minAmount: this.initialMinAmount,
      maxAmount: this.initialMaxAmount,
    };
  },
  watch: {
    initialMinAmount(newVal) {
      this.minAmount = newVal;
    },
    initialMaxAmount(newVal) {
      this.maxAmount = newVal;
    },
  },
  methods: {
    applyFilter() {
      this.$emit("apply", {
        min: this.minAmount,
        max: this.maxAmount,
      });
    },
  },
});
</script>
