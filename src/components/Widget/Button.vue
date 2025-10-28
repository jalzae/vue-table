<template>
  <div class="flex justify-between" :class="calendar ? 'relative' : ''">
    <Button class="gap-2" @click="handleClick" :class="class" :variant="variant" v-bind="$attrs">
      <WidgetIcon v-if="leading" :icon="leading" />
      <span> {{ calendar ? $t(selectedYear) : $t(title) }}</span>
      <WidgetIcon v-if="trailing" :icon="trailing" />
    </Button>

    <div v-if="isCalendar" class="absolute z-50 mt-9 right-0 p-4 bg-white shadow-lg border rounded-lg">
      <WidgetCalendar @back="isCalendar = !isCalendar" @apply="selectDate" />
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
import type { ButtonVariants } from "../ui/button";
export default defineComponent({
  name: "WidgetButton",
  props: {
    title: String,
    variant: {
      type: String as PropType<ButtonVariants["variant"]>,
      default: "default" as ButtonVariants["variant"],
    },
    class: {
      type: String,
      default: "",
    },
    trailing: {
      type: String,
      required: false,
    },
    action: String,
    trailingClass: {
      type: String,
      required: false,
    },
    leading: {
      type: String,
      required: false,
    },
    leadingClass: {
      type: String,
      required: false,
    },
    loop: {
      type: Boolean,
      default: false,
    },
    calendar: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      locale: this.$t('en'),
      isCalendar: false,
      selectedYear: "This Month",
    };
  },
  methods: {
    selectDate({ startDate, endDate }) {
      this.selectedYear =
        this.$helper.formatDateCustom(startDate, "DD MMMM YYYY", this.locale) +
        " - " +
        this.$helper.formatDateCustom(endDate, "DD MMMM YYYY", this.locale);
      this.$emit("apply", {
        startDate: this.$helper.formatDateCustom(startDate, "DD-MM-YYYY"),
        endDate: this.$helper.formatDateCustom(endDate, "DD-MM-YYYY"),
      });
    },
    handleClick() {
      if (this.calendar) {
        this.isCalendar = !this.isCalendar;
      } else if (this.loop) {
        this.$emit("action", this.action);
      } else {
        this.$emit(this.action);
      }
    },
  },
});
</script>
