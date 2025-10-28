<template>
  <div class="relative w-full" :classCustom="classCustom">
    <div
      class="flex justify-between w-full gap-1 items-center cursor-pointer"
      @click="showPicker = !showPicker"
    >
      <span class="flex items-center gap-1">
        <WidgetIcon icon="calendar" class="text-gray-900" />
        <span class="p-0 rounded-md text-gray-900 whitespace-nowrap">
          {{
            inputValue ||
            (mode === "single"
              ? $t("date format")
              : $t("date format") + " - " + $t("date format"))
          }}
        </span>
      </span>
      <WidgetIcon
        @click="showPicker = !showPicker"
        :icon="showPicker ? 'chevronup' : 'chevrondown'"
        class="text-gray-900 shrink-0"
      />
    </div>

    <div
      v-if="showPicker"
      class="absolute z-50 mt-2 left-0 bg-white border rounded-lg shadow-lg max-w-xs px-2 card"
    >
      <!-- Date input + Today (only for single mode) -->
      <div v-if="mode == 'single'">
        <div class="flex gap-1">
          <input
            type="text"
            v-model="inputVal"
            @input="formatInputDate($event, 'single')"
            @keypress="validateDateInput"
            class="w-full px-3 py-2 mb-2 rounded-lg border border-gray-500"
            :placeholder="$t('date format')"
            maxlength="10"
          />
          <button
            class="px-3 py-2 mb-2 rounded-lg border border-gray-500"
            @click="setToday"
          >
            {{ $t("Today") }}
          </button>
        </div>
        <VCalendar
          :is-date-picker="mode === 'single'"
          :value="selectedDate"
          @dayclick="onSelectDate"
          class="w-full"
          :expanded="true"
          :attributes="calendarAttributes"
          color="red"
          :max-date="maxDate"
          :locale="$i18n.locale"
        />
      </div>

      <!-- VCalendar -->
      <div
        v-else-if="mode == 'range'"
        class="flex flex-col gap-2 text-sm text-gray-600 mt-2 px-1"
      >
        <!-- Manual Inputs -->
        <div class="flex flex-col gap-2">
          <div class="flex gap-2">
            <input
              type="text"
              v-model="startInputVal"
              @input="formatInputDate($event, 'start')"
              @keypress="validateDateInput"
              class="w-full px-3 py-2 mb-2 rounded-lg border border-gray-500"
              :placeholder="$t('date format')"
              maxlength="10"
            />
            <input
              type="text"
              v-model="endInputVal"
              @input="formatInputDate($event, 'end')"
              @keypress="validateDateInput"
              class="w-full px-3 py-2 mb-2 rounded-lg border border-gray-500"
              :placeholder="$t('date format')"
              maxlength="10"
            />
          </div>
          <div v-if="dateRangeError" class="text-xs text-red-600 -mt-2 mb-1">
            {{ dateRangeError }}
          </div>
        </div>

        <!-- VCalendar -->
        <VCalendar
          :expanded="true"
          color="red"
          :attributes="rangeAttrs"
          @dayclick="onDayClick"
          :max-date="maxDate"
          :locale="$i18n.locale"
        >
          <template #pane="{ pane, index }">
            <div class="card calendar-pane">
              <CalendarMonth :month="pane.month" />
            </div>
          </template>
        </VCalendar>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "WidgetFilterInputCalendar",
  props: {
    placeholder: {
      type: String,
      default: "dd.mm.yyyy",
    },
    classCustom: {
      type: String,
      default: "",
    },
    mode: {
      type: String,
      default: "single", // "single" | "range"
    },
    initialValue: {
      type: [String, Object] as PropType<string | { start: Date; end: Date }>,
      default: null,
    },
  },
  data() {
    return {
      inputValue: "",
      inputVal: "",
      selectedDate: null as Date | { start: Date; end: Date } | null,
      showPicker: false,
      calendarAttributes: [] as any[],
      startDate: null as Date | null,
      endDate: null as Date | null,
      startInputVal: "",
      endInputVal: "",
      dateRangeError: "",
      maxDate: new Date(),
      rangeAttrs: [] as any[],
    };
  },
  methods: {
    validateDateInput(event: KeyboardEvent) {
      const char = event.key;
      // Allow only numbers and dots
      if (!/[0-9.]/.test(char)) {
        event.preventDefault();
      }
    },
    formatInputDate(event: Event, type: string) {
      const input = event.target as HTMLInputElement;
      let value = input.value.replace(/[^0-9.]/g, ""); // Remove non-numeric and non-dot characters

      // Auto-add dots after day and month
      if (value.length >= 2 && value[2] !== ".") {
        value = value.slice(0, 2) + "." + value.slice(2);
      }
      if (value.length >= 5 && value[5] !== ".") {
        value = value.slice(0, 5) + "." + value.slice(5);
      }

      // Limit to dd.mm.yyyy format
      if (value.length > 10) {
        value = value.slice(0, 10);
      }

      // Update the appropriate model
      if (type === "single") {
        this.inputVal = value;
        this.handleManualInput();
      } else if (type === "start") {
        this.startInputVal = value;
        this.handleStartInput();
      } else if (type === "end") {
        this.endInputVal = value;
        this.handleEndInput();
      }
    },
    handleClickOutside(event: MouseEvent) {
      const pickerEl = this.$el as HTMLElement;
      if (pickerEl && !pickerEl.contains(event.target as Node)) {
        this.showPicker = false;
      }
    },
    onDayClick(day: any) {
      const clickedDate = day.date;

      if (!this.startDate || (this.startDate && this.endDate)) {
        // Start new range
        this.startDate = clickedDate;
        this.endDate = null;
        this.dateRangeError = "";
      } else if (!this.endDate) {
        // End date selected, ensure correct order
        if (clickedDate < this.startDate) {
          this.endDate = this.startDate;
          this.startDate = clickedDate;
        } else {
          this.endDate = clickedDate;
        }
      }

      this.startInputVal = this.startDate
        ? this.formatDate(this.startDate)
        : "";
      this.endInputVal = this.endDate ? this.formatDate(this.endDate) : "";

      // Only update range and emit when both dates are selected
      if (this.startDate && this.endDate) {
        this.updateRangeAttrs();
        this.updateRangeInput();
      }
    },

    handleStartInput() {
      if (!this.startInputVal) {
        this.dateRangeError = "";
        return;
      }
      const [dd, mm, yyyy] = this.startInputVal.split(".");
      if (dd && mm && yyyy && yyyy.length === 4) {
        this.startDate = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
        this.validateDateRange();
      }
    },

    handleEndInput() {
      if (!this.endInputVal) {
        this.dateRangeError = "";
        return;
      }
      const [dd, mm, yyyy] = this.endInputVal.split(".");
      if (dd && mm && yyyy && yyyy.length === 4) {
        this.endDate = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
        this.validateDateRange();
      }
    },

    validateDateRange() {
      if (this.startDate && this.endDate) {
        if (this.startDate > this.endDate) {
          this.dateRangeError = this.$t(
            "Earliest date must be before latest date."
          );
        } else if (this.endDate < this.startDate) {
          this.dateRangeError = this.$t(
            "Latest date must be after earliest date."
          );
        } else {
          this.dateRangeError = "";
          // Only update range when both dates are valid
          this.updateRangeAttrs();
          this.updateRangeInput();
        }
      }
    },
    onSelectDate(day: any) {
      if (this.mode === "single") {
        this.setDate(day.date);
        this.showPicker = false;
        this.$emit("confirm", this.inputValue);
      } else if (this.mode === "range") {
        this.selectedDate = day;
        this.updateCalendarHighlight();
        if (day.start && day.end) {
          this.inputValue = `${this.formatDate(day.start)} - ${this.formatDate(day.end)}`;
          this.$emit("confirm", this.inputValue);
        }
      }
    },
    setDate(date: Date) {
      this.selectedDate = date;
      this.inputValue = this.formatDate(date);
      this.inputVal = this.formatDate(date);
      this.updateCalendarHighlight();
    },
    setToday() {
      const today = new Date();
      this.setDate(today);
      this.$emit("confirm", this.inputValue);
    },
    updateCalendarHighlight() {
      if (this.mode === "single" && this.selectedDate instanceof Date) {
        this.calendarAttributes = [
          {
            key: "selected",
            highlight: {
              class: "bg-[#AD5160] text-white rounded-full",
            },
            dates: this.selectedDate,
          },
        ];
      } else if (
        this.mode === "range" &&
        this.selectedDate &&
        !(this.selectedDate instanceof Date)
      ) {
        this.calendarAttributes = [
          {
            key: "range",
            highlight: {
              start: { class: "bg-[#AD5160] text-white rounded-full" },
              base: { class: "bg-[#AD5160]/30" }, // lighter fill between
              end: { class: "bg-[#AD5160] text-white rounded-full" },
            },
            dates: this.selectedDate,
          },
        ];
      }
    },
    toDateInputValue(date: Date): string {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    },
    formatDate(date: Date): string {
      const dd = String(date.getDate()).padStart(2, "0");
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const yyyy = date.getFullYear();
      return `${dd}.${mm}.${yyyy}`;
    },
    handleManualInput() {
      if (!this.inputVal) return;
      const [dd, mm, yyyy] = this.inputVal.split(".");
      if (dd && mm && yyyy && yyyy.length === 4) {
        this.inputValue = `${dd}.${mm}.${yyyy}`;
        this.selectedDate = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
        this.updateCalendarHighlight();
      }
    },
    updateRangeInput() {
      if (this.mode === "range") {
        if (this.startDate && this.endDate) {
          // Only update if dates are valid
          if (!this.dateRangeError) {
            this.inputValue = `${this.formatDate(this.startDate)} - ${this.formatDate(this.endDate)}`;
            this.$emit("confirm", { start: this.startDate, end: this.endDate });
            // Auto-close picker after both dates are selected
            this.showPicker = false;
          }
        } else if (this.startDate) {
          this.inputValue = this.formatDate(this.startDate);
        } else {
          this.inputValue = "";
        }
      }
    },
    updateRangeAttrs() {
      if (!this.startDate || !this.endDate) {
        this.rangeAttrs = [];
        return;
      }
      this.rangeAttrs = [
        {
          key: "selectedRange",
          highlight: {
            color: "#AD5160",
          },
          dates: { start: this.startDate, end: this.endDate },
        },
      ];

      //emit to parent
    },
  },
  watch: {
    initialValue: {
      immediate: true,
      handler(val) {
        if (!val) {
          // Clear all dates when initialValue is null/undefined
          if (this.mode === "range") {
            this.startDate = null;
            this.endDate = null;
            this.startInputVal = "";
            this.endInputVal = "";
            this.inputValue = "";
            this.rangeAttrs = [];
          } else {
            this.selectedDate = null;
            this.inputValue = "";
            this.inputVal = "";
            this.calendarAttributes = [];
          }
          return;
        }

        if (this.mode === "single" && typeof val === "string") {
          // Parse date string in format "dd.mm.yyyy"
          const [dd, mm, yyyy] = val.split(".");
          if (dd && mm && yyyy) {
            const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
            this.setDate(date);
          }
        } else if (
          this.mode === "range" &&
          typeof val === "object" &&
          val.start &&
          val.end
        ) {
          // Set range dates
          this.startDate =
            val.start instanceof Date ? val.start : new Date(val.start);
          this.endDate = val.end instanceof Date ? val.end : new Date(val.end);
          this.startInputVal = this.formatDate(this.startDate);
          this.endInputVal = this.formatDate(this.endDate);
          this.inputValue = `${this.startInputVal} - ${this.endInputVal}`;
          this.updateRangeAttrs();
        }
      },
    },
  },
  mounted() {
    document.addEventListener("click", this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
  },
});
</script>

<style scoped>
input[type="date"]::-webkit-inner-spin-button,
input[type="date"]::-webkit-calendar-picker-indicator {
  display: none;
  -webkit-appearance: none;
}
</style>
