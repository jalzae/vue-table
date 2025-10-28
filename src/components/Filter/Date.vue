<template>
  <div
    ref="modalRef"
    :class="
      isFlex
        ? 'flex gap-2 mt-4 w-full p-1'
        : 'bg-white rounded-lg shadow-lg p-4 w-96'
    "
  >
    <!-- Show "All Time" button when modelValue is empty array and inputs are not shown -->
    <div
      v-if="!showInputs && isModelValueEmpty && isFlex"
      class="flex items-center mb-4 w-full"
    >
      <button
        @click="applyAllTime"
        class="w-full h-[42px] px-4 border border-gray-300 rounded-lg bg-white text-sm text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-left"
      >
        {{ $t("All Time") }}
      </button>
    </div>

    <!-- Show inputs when showInputs is true or when there's initial data -->
    <div v-else class="flex items-center space-x-3 mb-4">
      <input
        type="number"
        v-model.number="durationValue"
        placeholder="30"
        class="w-1/2 h-[42px] px-4 border border-gray-300 rounded-lg text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        @change="applyDuration"
      />

      <div class="relative w-1/2">
        <button
          @click="toggleDropdown"
          class="w-full h-[42px] flex items-center justify-between px-4 border border-gray-300 rounded-lg bg-white text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <span>{{ $t(selectedUnitValue) }}</span>
          <svg
            class="w-4 h-4 ml-2 transition-transform duration-200"
            :class="{ 'rotate-180': isOpen }"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fill-rule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clip-rule="evenodd"
            />
          </svg>
        </button>

        <div
          v-if="isOpen"
          class="absolute z-10 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200 py-1"
        >
          <button
            v-for="unit in units"
            :key="unit.value"
            @click="selectUnit(unit)"
            class="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
            :class="{
              'bg-pink-100 text-pink-600': selectedUnit.value === unit.value,
            }"
          >
            {{ $t(unit.value) }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="!isFlex" class="flex justify-end">
      <button
        @click="applyDuration"
        class="bg-pink-100 text-[#AD5160] px-4 py-2 rounded-lg font-semibold hover:bg-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-300"
      >
        {{ $t("Apply") }}
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

interface DurationUnit {
  label: string;
  value: string;
}

export default defineComponent({
  name: "DurationPicker",
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
    initialValue: {
      type: Number,
      default: 30,
    },
    initialUnit: {
      type: String,
      default: "days",
    },
    units: {
      type: Array as () => DurationUnit[],
      default: () => [
        { label: "Day", value: "Day(s)" },
        { label: "Month", value: "Month(s)" },
        { label: "Year", value: "Year(s)" },
      ],
    },
    isFlex: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      durationValue: this.initialValue as number | null,
      isOpen: false,
      selectedUnit:
        (this.units.find(
          (u) => u.value === this.initialUnit
        ) as DurationUnit) || this.units[0],
      showInputs: this.initialValue == null,
    };
  },
  computed: {
    selectedUnitLabel(): string {
      return this.selectedUnit.label;
    },
    selectedUnitValue(): string {
      return this.selectedUnit.value;
    },
    isModelValueEmpty(): boolean {
      return Array.isArray(this.modelValue) && this.modelValue.length === 0;
    },
  },
  methods: {
    toggleDropdown() {
      this.isOpen = !this.isOpen;
    },
    selectUnit(unit: DurationUnit) {
      this.selectedUnit = unit;
      this.isOpen = false;
      if (this.isFlex) this.applyDuration();
    },
    applyAllTime() {
      // Set to 30 days
      this.durationValue = 30;
      this.showInputs = true;

      // Apply the duration immediately
      this.$emit("apply", {
        value: 30,
        unit: this.$t(this.selectedUnit.value) as string,
      });
    },
    applyDuration() {
      if (this.durationValue !== null && this.durationValue > 0) {
        this.$emit("apply", {
          value: this.durationValue,
          unit: this.$t(this.selectedUnit.value) as string,
        });
      } else {
        console.warn("Invalid duration value. Please enter a positive number.");
      }
    },

    handleClickOutside(event: MouseEvent) {
      const modal = this.$refs.modalRef as HTMLElement;
      if (this.isOpen && modal && !modal.contains(event.target as Node)) {
        this.isOpen = false;
      }
    },
  },

  mounted() {
    document.addEventListener("mousedown", this.handleClickOutside);
  },

  beforeUnmount() {
    document.removeEventListener("mousedown", this.handleClickOutside);
  },
});
</script>
