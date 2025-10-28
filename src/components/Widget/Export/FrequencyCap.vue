<template>
  <div class="space-y-4">
    <div>
      <h2 v-if="title" class="font-semibold text-gray-800">
        {{ $t("Frequency Cap") }}
      </h2>
      <p v-if="desc" class="text-sm text-gray-500">
        {{
          $t(
            "Limit the number of times a specific user sees the same campaign within a certain time period."
          )
        }}
      </p>
    </div>

    <div class="flex flex-col items-start">
      <WidgetInputCheck
        v-model="localEnabled"
        :value="true"
        title="Add Frequency Cap only for the selected Channel:"
        Class=" text-sm flex items-center  text-gray-700 cursor-pointer"
      />

      <label for="capCheckbox" class="text-sm text-gray-700 w-full px-6">
        <span>{{ $t("Exclude contacts that were contacted more than") }}</span>
        <div class="flex flex-between items-center gap-2">
          <input
            type="number"
            v-model.number="localMaxTimes"
            class="w-16 px-2 py-1 border rounded-md text-sm text-center"
            :disabled="!localEnabled"
            min="1"
            placeholder="4"
          />

          <span>{{ $t("times in the past") }}</span>

          <input
            type="number"
            v-model.number="localTimeWindow"
            placeholder="4"
            class="w-16 px-2 py-1 border rounded-md text-sm text-center"
            :disabled="!localEnabled"
            min="1"
          />

          <select
            v-model="localUnit"
            class="custom-select px-4 py-1 border rounded-md text-sm w-40 mb-2"
            :disabled="!localEnabled"
          >
            <option value="days">{{ $t("Day(s)") }}</option>
            <option value="weeks">{{ $t("Week(s)") }}</option>
            <option value="months">{{ $t("Month(s)") }}</option>
          </select>
        </div>
      </label>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
  name: "FrequencyCap",
  props: {
    enabled: {
      type: Boolean,
      default: true,
    },
    isFreqDefault: {
      type: Boolean,
      default: false,
    },
    title: {
      type: Boolean,
      default: true,
    },
    desc: {
      type: Boolean,
      default: true,
    },
    maxTimes: {
      type: Number,
      default: "",
    },
    timeWindow: {
      type: Number,
      default: "",
    },
    unit: {
      type: String as () => "days" | "weeks" | "months",
      default: "days",
    },
  },
  data() {
    return {
      localEnabled: this.enabled,
      localIsFreq: this.isFreqDefault,
      localMaxTimes: this.maxTimes,
      localTimeWindow: this.timeWindow,
      localUnit: this.unit,
    };
  },
  watch: {
    localEnabled() {
      this.emitCap();
      this.emitFreq();
    },
    localIsFreq() {
      this.emitFreq();
    },
    localMaxTimes() {
      this.emitCap();
    },
    localTimeWindow() {
      this.emitCap();
    },
    localUnit() {
      this.emitCap();
    },
    // keep syncing from props
    enabled(newVal) {
      this.localEnabled = newVal;
    },
    isFreqDefault(newVal) {
      this.localIsFreq = newVal;
    },
    maxTimes(newVal) {
      this.localMaxTimes = newVal;
    },
    timeWindow(newVal) {
      this.localTimeWindow = newVal;
    },
    unit(newVal) {
      this.localUnit = newVal;
    },
  },
  methods: {
    emitCap() {
      this.$emit("applyCap", {
        enabled: this.localEnabled,
        maxTimes: this.localMaxTimes,
        timeWindow: this.localTimeWindow,
        unit: this.localUnit,
      });
    },
    emitFreq() {
      this.$emit("applyFreq", {
        isCap: this.localEnabled,
        isFreq: this.localIsFreq,
      });
    },
  },
});
</script>
