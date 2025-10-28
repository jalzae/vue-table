<template>
  <div
    class="relative w-full native-input-calendar"
    @click="showPicker = !showPicker"
  >
    <div>
      <div
        class="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-none"
      >
        <WidgetIcon icon="calendar" class="text-gray-900" />
      </div>
      <input
        type="text"
        v-model="inputValue"
        @input="processInput($event, 'top')"
        :class="[
          'pl-10 pr-3 border rounded-lg focus:outline-none focus:ring-2',
          isFlex ? 'w-full py-2' : 'w-48 py-0.5',
          hasError
            ? 'border-red-500 focus:ring-red-500'
            : 'border-gray-300 focus:ring-primary focus:border-primary',
        ]"
      />
      <span
        v-if="!inputValue"
        class="absolute left-10 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
      >
        {{ placeholder }}
        <!-- {{ $i18n.locale === 'en' ? 'DD.MM.YYYY' : 'TT.MM.JJJJ' }} -->
      </span>
    </div>
    <div
      v-if="showPicker"
      class="absolute z-50 mt-2 max-w-xs px-2 card bg-white"
      @click.stop
    >
      <div class="relative">
        <input
          type="text"
          v-model="inputVal"
          @input="processInput($event, 'manual')"
          maxlength="10"
          class="w-full px-3 py-2 mb-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
        <span
          v-if="!inputVal"
          class="absolute left-3 top-2 text-gray-400 pointer-events-none"
        >
          {{ placeholder }}
          <!-- {{ $i18n.locale === 'en' ? 'DD.MM.YYYY' : 'TT.MM.JJJJ' }} -->
        </span>
      </div>

      <!-- VCalendar -->
      <VCalendar
        is-date-picker
        :value="selectedDate"
        @dayclick="onSelectDate"
        class="w-full"
        :expanded="true"
        :max-date="maxDate"
        :min-date="minDate"
        :disabled-dates="minDate ? [minDate] : undefined"
        :locale="$i18n.locale"
        :select-attribute="{ dot: true }"
      />

      <!-- Buttons -->
      <div class="flex justify-end items-center py-2 border-t gap-4">
        <Button variant="primaryCancelNoBorder" @click="clear">
          {{ $t("Clear") }}
        </Button>
        <Button @click="confirm">{{ $t("Confirm") }}</Button>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "WidgetInputCalendar",
  props: {
    placeholder: {
      type: String,
      default: "DD.MM.YYYY",
    },
    classCustom: {
      type: String,
      default: "",
    },
    maxDate: {
      type: Date,
      default: null,
    },
    minDate: {
      type: Date,
      default: null,
    },
    isFlex: {
      type: Boolean,
      default: false,
    },
    hasError: {
      type: Boolean,
      default: false,
    },
    initialValue: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      inputValue: this.initialValue || "",
      inputVal: this.initialValue || "",
      selectedDate: this.initialValue
        ? this.parseDate(this.initialValue)
        : null,
      showPicker: false,
    };
  },
  watch: {
    initialValue(newVal) {
      if (newVal) {
        this.inputValue = newVal;
        this.inputVal = newVal;
        this.selectedDate = this.parseDate(newVal);
      }
    },
  },
  beforeUnmount() {
    // Remove event listener saat component di-destroy
    document.removeEventListener("click", this.handleClickOutside);
    document.removeEventListener("keydown", this.handleKeyDown);
  },
  mounted() {
    document.addEventListener("click", this.handleClickOutside);
    document.addEventListener("keydown", this.handleKeyDown);
  },
  methods: {
    handleClickOutside(event) {
      if (!event.target.closest(".native-input-calendar") && this.showPicker) {
        this.showPicker = false;
      }
    },

    handleKeyDown(event) {
      // Close dropdown dengan ESC key
      if (event.key === "Escape" && this.showPicker) {
        this.showPicker = false;
      }
    },
    processInput(e: Event, target: "top" | "manual") {
      let val = (e.target as HTMLInputElement).value;

      // Remove non-digits
      val = val.replace(/\D/g, "");

      // Insert dots automatically
      if (val.length > 2 && val.length <= 4) {
        val = val.slice(0, 2) + "." + val.slice(2);
      } else if (val.length > 4) {
        val = val.slice(0, 2) + "." + val.slice(2, 4) + "." + val.slice(4, 8);
      }

      // Sync fields depending on source
      if (target === "top") {
        this.inputValue = val;
        this.inputVal = val;
      } else {
        this.inputVal = val;
        this.inputValue = val;
      }

      // If complete (DD.MM.YYYY) validate date
      if (val.length === 10) {
        const [dd, mm, yyyy] = val.split(".").map(Number);
        const date = new Date(yyyy, mm - 1, dd);

        if (
          date.getFullYear() === yyyy &&
          date.getMonth() === mm - 1 &&
          date.getDate() === dd
        ) {
          this.inputValue = val;
          this.inputVal = val;
          this.selectedDate = date;

          if (target === "top") {
            this.$emit("confirm", this.inputValue);
          }
        } else {
          this.inputValue = "";
          this.inputVal = "";
          this.selectedDate = null;
        }
      } else {
        this.selectedDate = null;
      }
    },
    onSelectDate(day: { date: Date }) {
      if (this.maxDate && day.date > this.maxDate) {
        return; // ignore clicks after today
      }
      if (this.minDate && day.date < this.minDate) {
        return; // ignore clicks before minDate
      }

      this.selectedDate = day.date;
      this.inputValue = this.formatDate(day.date);
      this.inputVal = this.formatDate(day.date);
      this.showPicker = false;
      this.$emit("confirm", this.inputValue);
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
    parseDate(str: string): Date | null {
      const [dd, mm, yyyy] = str.split(".");
      if (!dd || !mm || !yyyy) return null;
      return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    },

    clear() {
      this.inputValue = "";
      this.inputVal = "";
      this.selectedDate = null;
      this.showPicker = false;
    },
    confirm() {
      this.showPicker = false;
      this.$emit("confirm", this.inputValue);
    },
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
