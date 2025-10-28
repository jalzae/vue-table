<template>
  <div class="bg-white px-6 pt-4 pb-2">
    <div class="flex items-center space-x-4 text-sm font-medium text-gray-600">
      <div
        v-for="(step, index) in steps"
        :key="index"
        class="flex items-center gap-2"
      >
        <div
          :class="[
            phase === index
              ? 'bg-green-200 px-2 py-1 rounded-xl cursor-pointer'
              : '',
            phase > index ? 'cursor-pointer' : '',
          ]"
          class="flex flex-row gap-2 justify-center items-center"
          @click="phase >= index ? $emit('setPhase', index) : null"
        >
          <div
            v-if="phase == index || phase < index"
            :class="[
              'w-6 h-6 flex items-center justify-center rounded-full text-xs font-semibold',
              phase === index
                ? 'bg-green-500 text-white'
                : 'bg-white text-green-600 border border-green-300 ',
            ]"
          >
            {{ index + 1 }}
          </div>
          <div v-else>
            <WidgetIcon icon="mdiCheckCircle" class="text-green-500" />
          </div>
          <div class="font-bold">
            {{ $t(step.label) }}
          </div>
        </div>

        <span v-if="index !== steps.length - 1" class="text-gray-300"
          >................</span
        >
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
  name: "WidgetStep",
  props: {
    phase: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      steps: [
        { label: this.$t("Select Recipient"), phase: "select_recipient" },
        { label: this.$t("Select Filter"), phase: "select_filter" },
        { label: this.$t("Review Recipients"), phase: "review_recipients" },
        { label: this.$t("Summary"), phase: "summary" },
      ],
    };
  },
});
</script>
