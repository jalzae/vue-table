<template>
  <div class="w-96 bg-white rounded-lg shadow-lg p-4">
    <div class="mb-4">
      <label class="block text-sm font-semibold text-gray-700 mb-3">
        {{ $t("Submission Status") }}
      </label>
      <div class="space-y-2">
        <label
          v-for="st in submissionStatuses"
          :key="st"
          class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
        >
          <input
            :checked="isSelected(st)"
            type="checkbox"
            class="w-4 h-4 text-primary"
            @change="toggleStatus(st)"
          />
          <span class="text-sm text-gray-700">{{ $t(st) }}</span>
        </label>
      </div>
    </div>

    <div class="mb-4">
      <label class="block text-sm font-semibold text-gray-700 mb-2">
        {{ $t("Date Range (Optional)") }}
      </label>
      <div class="flex gap-2">
        <input
          type="date"
          v-model="fromDate"
          class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
        />
        <input
          type="date"
          v-model="toDate"
          class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
        />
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
  name: "SubmissionFilter",
  props: {
    initialStatuses: {
      type: Array as () => string[],
      default: () => [],
    },
    initialFromDate: {
      type: String,
      default: "",
    },
    initialToDate: {
      type: String,
      default: "",
    },
    statuses: {
      type: Array as () => string[],
      default: () => ["Pending", "Approved", "Rejected", "In Review"],
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      selectedStatuses: this.initialStatuses ? [...this.initialStatuses] : [],
      fromDate: this.initialFromDate,
      toDate: this.initialToDate,
      submissionStatuses: this.statuses,
    };
  },
  watch: {
    initialStatuses(newVal) {
      if (Array.isArray(newVal)) {
        this.selectedStatuses = [...newVal];
      }
    },
    initialFromDate(newVal) {
      this.fromDate = newVal;
    },
    initialToDate(newVal) {
      this.toDate = newVal;
    },
  },
  methods: {
    isSelected(status: string): boolean {
      return this.selectedStatuses.includes(status);
    },
    toggleStatus(status: string) {
      const index = this.selectedStatuses.indexOf(status);
      if (index > -1) {
        this.selectedStatuses.splice(index, 1);
      } else {
        this.selectedStatuses.push(status);
      }
    },
    applyFilter() {
      const result = {
        statuses: this.selectedStatuses,
      } as any;

      if (this.fromDate) {
        result.fromDate = this.fromDate;
      }
      if (this.toDate) {
        result.toDate = this.toDate;
      }

      this.$emit("apply", result);
    },
  },
});
</script>
