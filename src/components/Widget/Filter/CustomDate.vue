<template>
  <div :class="isFlex ? 'flex gap-2 w-full' : 'flex items-center gap-1 py-2'">
    <div :class="isFlex ? 'relative' : ''">
      <WidgetSelectList
        v-model="selectedOperator"
        :list="operatorGroups"
        empty-label="All Values"
        :selectAll="false"
        :isSearch="false"
        :classCustom="isFlex ? 'h-[44px] items-center' : 'h-[32px] items-center'"
      />
    </div>
    <!-- Inputs depending on operator type -->
    <div
      v-if="getCurrentConfig().input !== 'none'"
      :class="isFlex ? 'relative w-full' : 'flex items-center h-2'"
    >
      <div v-if="getCurrentConfig().input === 'single'">
        <WidgetInputCalendarSingle
          @confirm="setSingleDate"
          :placeholder="$t('date format')"
          :max-date="new Date()"
          :isFlex="isFlex"
          :has-error="false"
          :initial-value="value.single"
        />
      </div>
      <div
        class="relative w-full bg-white p-2 rounded-lg border border-gray-300"
        v-else-if="getCurrentConfig().input === 'range'"
      >
        <WidgetFilterInputCalendar
          @confirm="setRangeDate"
          :placeholder="$t('date format')"
          :max-date="new Date()"
          :isFlex="isFlex"
          :has-error="false"
          :initial-value="getRangeInitialValue()"
          mode="range"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import DatePicker from "./DatePicker.vue";
export default defineComponent({
  name: "DateFilter",
  components: { DatePicker },
  props: {
    modelValue: {
      type: Object,
      default: () => ({
        operator: { label: "Exact Date", value: "exact", input: "single" },
        value: { single: "", start: "", end: "", amount: "", month: "" },
      }),
    },
    isFlex: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      operatorGroups: [
        { label: "Exact Date", value: "exact", input: "single" },
        { label: "Fixed Period", value: "period", input: "range" },
        { label: "Before", value: "before", input: "single" },
        { label: "After", value: "after", input: "single" },
        { label: "Filled", value: "filled", input: "none" },
        { label: "Not filled", value: "notfilled", input: "none" },
      ],
      selectedOperator: {
        label: "Exact Date",
        value: "exact",
        input: "single",
      },
      value: {
        single: "",
        start: "",
        end: "",
        amount: "",
        month: "",
      },
      isDropdownOpen: false,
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
    selectedOperator(newVal, oldVal) {
      // Reset value when input type changes
      if (oldVal && newVal?.input !== oldVal?.input) {
        this.value = {
          single: "",
          start: "",
          end: "",
          amount: "",
          month: "",
        };
      }
      this.emitChange();
    },
    isDropdownOpen(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          document.addEventListener("click", this.handleClickOutside, true);
        });
      } else {
        document.removeEventListener("click", this.handleClickOutside, true);
      }
    },
  },
  methods: {
    getCurrentConfig() {
      return (
        this.operatorGroups.find(
          (op) => op.value === this.selectedOperator?.value
        ) || {
          input: "none",
        }
      );
    },
    toggleDropdown() {
      this.isDropdownOpen = !this.isDropdownOpen;
    },
    handleClickOutside(event: MouseEvent) {
      if (!this.isDropdownOpen) return;

      const dropdown = this.$refs.dropdownRef as HTMLElement;
      const toggleButton = this.$refs.toggleButton as HTMLElement;
      const target = event.target as HTMLElement;

      if (!target) return;

      // Check if click is inside dropdown or toggle
      const isInsideDropdown = dropdown?.contains(target);
      const isInsideToggle = toggleButton?.contains(target);

      // Check if click is inside any calendar popup (which might render outside dropdown)
      const isInsideCalendar =
        target.closest(".native-input-calendar") !== null ||
        target.closest(".card.bg-white") !== null ||
        target.closest(".vc-container") !== null;

      // Only close if click is completely outside all related elements
      if (!isInsideDropdown && !isInsideToggle && !isInsideCalendar) {
        this.isDropdownOpen = false;
      }
    },
    emitChange() {
      const payload = {
        operator: this.selectedOperator,
        value: this.value,
      };
      this.$emit("update:modelValue", payload);
      this.$emit("apply", payload);
    },
    setSingleDate(val: string) {
      if (this.value.single === val) return; // Prevent unnecessary updates
      this.value.single = val;
      this.emitChange();
    },
    setRangeDate(val: any) {
      // Handle different input formats
      let newStart = "";
      let newEnd = "";

      // Check if val has start/end Date objects (from InputCalendar)
      if (val?.start && val?.end) {
        newStart = this.formatDateToString(val.start);
        newEnd = this.formatDateToString(val.end);
      }
      // Fallback to old format (startDateFormat/startDate)
      else {
        newStart = val?.startDateFormat || val?.startDate || "";
        newEnd = val?.endDateFormat || val?.endDate || "";
      }

      // Prevent unnecessary updates
      if (this.value.start === newStart && this.value.end === newEnd) return;

      this.value.start = newStart;
      this.value.end = newEnd;
      this.isDropdownOpen = false;
      this.emitChange();
    },
    formatDateToString(date: Date | string): string {
      if (!date) return "";

      // If already a string, return as is
      if (typeof date === "string") return date;

      // Convert Date object to dd.mm.yyyy format
      const d = date instanceof Date ? date : new Date(date);
      const dd = String(d.getDate()).padStart(2, "0");
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const yyyy = d.getFullYear();
      return `${dd}.${mm}.${yyyy}`;
    },
    parseDateString(dateStr: string): Date | null {
      if (!dateStr) return null;

      // Parse dd.mm.yyyy format
      const parts = dateStr.split(".");
      if (parts.length === 3) {
        const [dd, mm, yyyy] = parts;
        return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
      }

      // Try parsing as regular date string
      const parsed = new Date(dateStr);
      return isNaN(parsed.getTime()) ? null : parsed;
    },
    getRangeInitialValue() {
      if (!this.value.start || !this.value.end) return null;

      const startDate = this.parseDateString(this.value.start);
      const endDate = this.parseDateString(this.value.end);

      if (!startDate || !endDate) return null;

      return { start: startDate, end: endDate };
    },
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside, true);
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
  appearance: textfield;
  -moz-appearance: textfield; /* Firefox */
}
</style>
