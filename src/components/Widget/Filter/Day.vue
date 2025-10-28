<template>
  <div class="w-96 bg-white rounded-lg shadow-lg p-4">
    <div class="mb-4">
      <label class="block text-sm font-semibold text-gray-700 mb-3">
        {{ $t("Select Days") }}
      </label>
      <div class="grid grid-cols-2 gap-2">
        <label v-for="day in days" :key="day" class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            :checked="isSelected(day)"
            type="checkbox"
            class="w-4 h-4 text-primary"
            @change="toggleDay(day)"
          />
          <span class="text-sm text-gray-700">{{ $t(day) }}</span>
        </label>
      </div>
    </div>

    <div class="flex justify-end gap-2">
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
  name: "DayFilter",
  props: {
    initialDays: {
      type: Array as () => string[],
      default: () => [],
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      selectedDays: this.initialDays ? [...this.initialDays] : [],
    };
  },
  watch: {
    initialDays(newVal) {
      if (Array.isArray(newVal)) {
        this.selectedDays = [...newVal];
      }
    },
  },
  methods: {
    isSelected(day: string): boolean {
      return this.selectedDays.includes(day);
    },
    toggleDay(day: string) {
      const index = this.selectedDays.indexOf(day);
      if (index > -1) {
        this.selectedDays.splice(index, 1);
      } else {
        this.selectedDays.push(day);
      }
    },
    applyFilter() {
      this.$emit("apply", this.selectedDays);
    },
  },
});
</script>
