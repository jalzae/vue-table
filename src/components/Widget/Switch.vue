<template>
  <div class="flex items-center gap-2">
    <div
      class="flex items-center rounded-full h-6 w-[40px] justify-between px-2 cursor-pointer transition-colors duration-200 select-none"
      :class="[
        modelValue ? bgTrue : bgFalse,
        disabled ? ' cursor-not-allowed' : 'cursor-pointer',
      ]"
      @click="!disabled && toggle()"
      role="switch"
      :aria-checked="modelValue"
      :tabindex="disabled ? -1 : 0"
      @keydown.space.prevent="!disabled && toggle()"
    >
      <div class="py-1 relative">
        <span
          class="text-xs font-medium z-10 whitespace-nowrap"
          :class="[modelValue ? classTextTrue : classTextFalse, width]"
        >
        </span>
        <div
          class="w-4 h-4 rounded-full absolute top-1/2 -translate-y-1/2 transition-transform duration-200"
          :class="[
            modelValue ? 'translate-x-[14px]' : 'translate-x-[-4px]',
            modelValue ? colorDotTrue : colorDotFalse,
          ]"
        ></div>
      </div>
    </div>
    <span class="text-gray-700 text-[16px]">{{
      modelValue ? $t(defaultTrue) : $t(defaultFalse)
    }}</span>
  </div>
</template>

<script>
import { defineComponent } from "vue";
export default defineComponent({
  name: "ToggleSwitch",
  props: {
    width: {
      type: String,
      default: "w-[24px]",
    },
    modelValue: {
      type: Boolean,
      default: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    defaultTrue: {
      type: String,
      default: "Include",
    },
    defaultFalse: {
      type: String,
      default: "Exclude",
    },
    bgTrue: {
      type: String,
      default: "bg-green-600",
    },
    bgFalse: {
      type: String,
      default: "bg-[#AD5160]",
    },
    classTextTrue: { type: String, default: "text-white" },
    classTextFalse: { type: String, default: "text-white" },
    classDotTrue: String,
    classDotFalse: String,
    colorDotTrue: {
      type: String,
      default: "bg-white",
    },
    colorDotFalse: {
      type: String,
      default: "bg-white",
    },
  },

  emits: ["update:modelValue"],

  methods: {
    toggle() {
      this.$emit("update:modelValue", !this.modelValue);
    },
  },
});
</script>
