<template>
  <div
    :class="
      isFlex
        ? 'flex gap-3 w-full items-center h-12'
        : 'flex items-center gap-1 py-2'
    "
  >
    <div :class="isFlex ? 'relative w-full h-12' : 'flex items-center'">
      <WidgetSelectList
        v-model="selectedOperator"
        :list="operatorGroups"
        empty-label="All Values"
        :selectAll="false"
        :isSearch="false"
        classCustom="h-[40px] items-center"
        labelClass="text-black"
      />
    </div>

    <!-- Inputs depending on operator type -->
    <div
      v-if="currentConfig.input !== 'none'"
      :class="isFlex ? 'relative w-full h-12' : 'h-6'"
    >
      <div v-if="currentConfig.input === 'single'">
        <WidgetInputCalendarSingle
          @confirm="setSingleDate"
          :placeholder="$t('date format')"
          :max-date="new Date()"
          :isFlex="isFlex"
          :has-error="false"
          :initial-value="value.single"
        />
      </div>

      <div class="relative w-full" v-else-if="currentConfig.input === 'range'">
        <div
          @click="toggleDropdown"
          class="cursor-pointer border rounded-lg bg-white text-sm px-3 py-2 flex justify-between items-center"
        >
          <span v-if="value.start && value.end" class="text-gray-700">
            {{ value.start }} - {{ value.end }}
          </span>
          <span v-else class="text-gray-400">
            {{ $t("Widget.TableFilter.4") }}
          </span>
          <WidgetIcon
            :icon="isDropdownOpen ? 'chevronup' : 'chevrondown'"
            class="w-4 h-4"
          />
        </div>

        <div
          v-if="isDropdownOpen"
          ref="dropdownRef"
          class="absolute z-10 mt-2 bg-white border border-gray-200 rounded-md shadow-lg"
        >
          <DatePicker
            @apply="setRangeDate"
            :initialStartDate="value.start || ''"
            :initialEndDate="value.end || ''"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import DatePicker from "./DatePicker.vue";

export default {
  name: "WidgetDateFilter",
  components: { DatePicker },

  props: {
    modelValue: {
      type: Object,
      default: () => ({
        operator: {
          label: "Exact Date",
          value: "exact",
          input: "single",
        },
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
      isDropdownOpen: false,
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
      previousInput: "single",
    };
  },

  computed: {
    currentConfig() {
      return (
        this.operatorGroups.find(
          (op) => op.value === this.selectedOperator?.value
        ) || { label: "", value: "", input: "none" }
      );
    },
  },

  watch: {
    modelValue: {
      handler(newVal) {
        if (newVal?.operator) {
          this.selectedOperator = newVal.operator;
        }
        if (newVal?.value) {
          this.value = { ...this.value, ...newVal.value };
        }
      },
      immediate: true,
      deep: true,
    },

    selectedOperator: {
      handler(newVal, oldVal) {
        if (oldVal && newVal?.input !== this.previousInput) {
          this.value = {
            single: "",
            start: "",
            end: "",
            amount: "",
            month: "",
          };
        }
        this.previousInput = newVal.input;
        this.emitChange();
      },
      deep: true,
    },
  },

  methods: {
    toggleDropdown() {
      this.isDropdownOpen = !this.isDropdownOpen;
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
      this.value.single = val;
      this.emitChange();
    },

    setRangeDate(val: any) {
      this.value.start = val.startDateFormat || val.startDate || "";
      this.value.end = val.endDateFormat || val.endDate || "";
      this.emitChange();
    },
  },
};
</script>

<style scoped>
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type="number"] {
  -moz-appearance: textfield;
}
</style>
