<template>
  <div class="inline-flex items-center gap-2">
    <div
      class="flex items-center rounded-full h-6 w-[70px] justify-between px-2 select-none relative transition-colors duration-300 ease-in-out"
      :class="[
        modelValue ? bgTrue : bgFalse,
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
      ]" @click="!disabled && toggle()" role="switch" :aria-checked="modelValue" :tabindex="disabled ? -1 : 0"
      @keydown.space.prevent="!disabled && toggle()">
      <!-- Texts fade in/out -->
      <transition name="fade" mode="out-in">
        <span v-if="modelValue" key="true" class="absolute left-1 top-1/2 -translate-y-1/2 z-10  ml-[2px]"
          :class="[classTextTrue, $i18n.locale == 'en' ? 'text-[12px]' : 'text-[10px]']">
          {{ $t(defaultTrue) }}
        </span>
        <span v-else key="false" class="absolute right-1 top-1/2 -translate-y-1/2 z-10 "
          :class="[classTextFalse, $i18n.locale == 'en' ? 'text-[12px]' : 'text-[10px]']">
          {{ $t(defaultFalse) }}
        </span>
      </transition>

      <!-- Dot with smooth transform -->
      <div class="w-4 h-4 rounded-full absolute top-1/2 -translate-y-1/2 transition-all duration-300 ease-in-out shadow"
        :class="[
          modelValue ? 'translate-x-[44px]' : 'translate-x-[-6px]',
          modelValue ? colorDotTrue : colorDotFalse,
        ]"></div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "ToggleSwitch",
  props: {
    modelValue: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    defaultTrue: { type: String, default: "Include" },
    defaultFalse: { type: String, default: "Exclude" },
    bgTrue: { type: String, default: "bg-green-600" },
    bgFalse: { type: String, default: "bg-[#AD5160]" },
    classTextTrue: { type: String, default: "text-white" },
    classTextFalse: { type: String, default: "text-white" },
    colorDotTrue: { type: String, default: "bg-white" },
    colorDotFalse: { type: String, default: "bg-white" },
  },
  emits: ["update:modelValue"],
  methods: {
    toggle() {
      this.$emit("update:modelValue", !this.modelValue);
    },
  },
});
</script>

<style scoped>
/* Fade transition for labels */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
