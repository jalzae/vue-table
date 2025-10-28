<template>
  <div :class="Class" class="flex gap-2">
    <div>
      <p class="py-2 px-4 rounded-lg cursor-pointer whitespace-nowrap" v-for="(item, index) in menu"
        @click="selectRange(index)" :class="selectedMenu == index
          ? 'bg-[#FAEEF0] text-[#AD5160]'
          : 'text-gray-900'
          ">
        {{ $t(item) }}
      </p>
    </div>
    <div class="card">
      <VCalendar :columns="2" :expanded="true" :color="selectedColor" :attributes="attrs" @dayclick="onDayClick"  :max-date="new Date()" :locale="$i18n.locale">
        <template #pane="{ pane, index }">
          <div class="card calendar-pane">
            <CalendarMonth :month="pane.month" />
          </div>
        </template>
      </VCalendar>
      <div class="flex justify-between py-4 gap-2">
        <div class="text-gray-900 items-center">
          {{ $helper.formatDateCustom(startDate, "DD MMMM YYYY", locale) }} -
          {{ $helper.formatDateCustom(endDate, "DD MMMM YYYY", locale) }}
        </div>
        <div class="flex gap-2">
          <Button variant="cancel" @click="$emit('back')">{{
            $t("Cancel")
            }}</Button>
          <Button @click="$emit('apply', { startDate, endDate }), $emit('back')">{{ $t("Apply") }}</Button>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
 props: {
  Class: {
   type: String,
   default: "",
  },
 },
 data() {
  return {
   selectedColor: "red",
   startDate: new Date(),
   endDate: new Date(),
   selectedMenu: null as number,
   locale: this.$t('en'),
   menu: [
    "Today",
    "Yesterday",
    "This Month",
    "Last 7 days",
    "Last 30 days",
    "Last 3 months",
    "Last 12 month",
    "All Time",
   ],
  };
 },
 mounted() {
  document.addEventListener("mousedown", this.handleClickOutside);
 },
 beforeUnmount() {
  document.removeEventListener("mousedown", this.handleClickOutside);
 },
 methods: {
  handleClickOutside(event: MouseEvent) {
   if (this.$el && !this.$el.contains(event.target as Node)) {
    this.$emit("back");
   }
  },
  selectRange(index: number) {
   const today = new Date();
   let start = new Date();

   switch (index) {
    case 0:
     start.setDate(today.getDate());
     break;
    case 1:
     start.setDate(today.getDate() - 1);
     today.setDate(today.getDate() - 1);
     break;
    case 2:
     start.setMonth(today.getMonth() - 1);
     start.setDate(today.getDate());
     break;
    case 3:
     start.setDate(today.getDate() - 6);
     break;
    case 4:
     start.setDate(today.getDate() - 29);
     break;
    case 5:
     start.setMonth(today.getMonth() - 3);
     start.setDate(today.getDate());
     break;
    case 6:
     start.setMonth(today.getMonth() - 12);
     start.setDate(today.getDate());
     break;
    case 7:
     start = new Date(2000, 0, 1);
     break;
   }

   this.startDate = start;
   this.endDate = today;

   this.selectedMenu = index;
  },
  onDayClick(day: any) {
   const clickedDate = day.date;

   if (!this.startDate || (this.startDate && this.endDate)) {
    this.startDate = clickedDate;
    this.endDate = null;
   } else if (!this.endDate) {
    if (clickedDate < this.startDate) {
     this.endDate = this.startDate;
     this.startDate = clickedDate;
    } else {
     this.endDate = clickedDate;
    }
   }
  },
 },
 computed: {
  attrs(): any {
   if (this.startDate && this.endDate) {
    const range = {
     key: "selectedRange",
     highlight: {
      color: "#AD5160",
     },
     dates: { start: this.startDate, end: this.endDate },
    };
    return [range];
   }
   return [];
  },
 },
});
</script>