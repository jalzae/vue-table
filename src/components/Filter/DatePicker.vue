<template>
  <div
    :class="
      isFlex ? 'flex gap-2 w-full' : 'bg-white rounded-lg shadow-lg p-4 w-72'
    "
  >
    <div :class="isFlex ? 'relative' : 'mb-4'">
      <label
        v-if="!isFlex"
        for="earliestDate"
        class="block text-gray-700 text-sm font-medium mb-2"
      >
        {{ $t("Widget.Filter.DatePicker.1") }}
      </label>
      <div class="relative">
        <WidgetInputCalendar
          @confirm="setEarliestDate"
          :placeholder="$t('date format')"
          :max-date="new Date()"
          :isFlex="isFlex"
          :has-error="hasEarliestValidationError"
          :initial-value="earliestDate"
        />
      </div>
      <p
        v-if="hasEarliestValidationError"
        :class="
          isFlex
            ? 'absolute top-full left-0 text-red-500 text-xs mt-0.5'
            : 'text-red-500 text-sm mt-1'
        "
      >
        {{ $t("Earliest date must be before latest date.") }}
      </p>
    </div>

    <div :class="isFlex ? 'relative' : 'mb-6'">
      <label
        v-if="!isFlex"
        for="latestDate"
        class="block text-gray-700 text-sm font-medium mb-2"
      >
        {{ $t("Widget.Filter.DatePicker.2") }}
      </label>
      <div class="relative">
        <WidgetInputCalendar
          @confirm="setLatestDate"
          :placeholder="$t('date format')"
          :max-date="new Date()"
          :isFlex="isFlex"
          :has-error="hasLatestValidationError"
          :initial-value="latestDate"
        />
      </div>
      <p
        v-if="hasLatestValidationError"
        :class="
          isFlex
            ? 'absolute top-full left-0 text-red-500 text-xs mt-0.5'
            : 'text-red-500 text-sm mt-1'
        "
      >
        {{ $t("Latest date must be after earliest date.") }}
      </p>
    </div>

    <div v-if="!isFlex" class="flex justify-end">
      <button
        @click="applyDates"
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
  props: {
    isFlex: {
      type: Boolean,
      default: false,
    },
    initialStartDate: {
      type: String,
      default: "",
    },
    initialEndDate: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      earliestDate: this.initialStartDate || "",
      latestDate: this.initialEndDate || "",
      hasEarliestValidationError: false,
      hasLatestValidationError: false,
    };
  },
  methods: {
    setEarliestDate(val: string) {
      this.earliestDate = val;
      if (this.isFlex) this.applyDates();
    },
    setLatestDate(val: string) {
      this.latestDate = val;
      if (this.isFlex) this.applyDates();
    },
    applyDates() {
      // Reset validation errors
      this.hasEarliestValidationError = false;
      this.hasLatestValidationError = false;

      // 🚫 Both empty — not allowed
      if (!this.earliestDate && !this.latestDate) {
        this.hasEarliestValidationError = true;
        this.hasLatestValidationError = true;
        return;
      }

      // ✅ Only one filled — allowed, emit partial
      if (!this.earliestDate || !this.latestDate) {
        this.$emit("apply", {
          startDateFormat: this.earliestDate || null,
          endDateFormat: this.latestDate || null,
          startDate: this.earliestDate
            ? this.$helper.toUtc(this.earliestDate)
            : null,
          endDate: this.latestDate ? this.$helper.toUtc(this.latestDate) : null,
        });
        return;
      }

      // ✅ Both filled — validate range
      const start = this.$helper.toUtc(this.earliestDate);
      const end = this.$helper.toUtc(this.latestDate);

      const startDate = new Date(start);
      const endDate = new Date(end);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);

      // 🚫 earliest > latest → not allowed
      if (startDate > endDate) {
        this.hasEarliestValidationError = true;
        this.hasLatestValidationError = true;
        return;
      }

      // ✅ Valid range — emit
      this.$emit("apply", {
        startDateFormat: this.earliestDate,
        endDateFormat: this.latestDate,
        startDate,
        endDate,
      });
    },
  },
});
</script>

<style>
.dp__main {
  --dp-border-radius: 8px;
  --dp-font-family:
    ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif,
    "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
}

.dp-custom-input {
  background-color: transparent;
  border: none;
  padding: 0;
  box-shadow: none;
  outline: none;
  width: 100%;
  height: 100%;
  cursor: pointer;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: #374151;
  padding-left: 2.5rem;
  padding-right: 1rem;
}

.custom-datepicker-wrapper {
  position: relative;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  width: 100%;
  height: 2.5rem;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.dp__clear_icon {
  display: none;
}

.custom-datepicker-wrapper.dp--focused {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.5);
}

.dp__input_icon {
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  height: 1.25rem;
  width: 1.25rem;
  color: #9ca3af;
}

.dp__input_icon_pad {
  padding-left: 0 !important;
}

.custom-calendar-popup {
  font-size: 0.875rem;
}

.custom-menu-popup {
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}

.custom-datepicker-wrapper .absolute {
  z-index: 1;
}
</style>
