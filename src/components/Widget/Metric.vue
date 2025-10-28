<template>
  <div class="grid gap-x-6 text-sm text-gray-600" :style="{
    gridTemplateColumns: `repeat(${Object.keys(data).length}, minmax(0,1fr))`,
  }">
    <div v-for="(value, key) in data" :key="key" class="flex flex-col items-start">
      <span class="text-xs text-gray-500 capitalize">
        {{ $t(key) }}
      </span>

      <span class="whitespace-nowrap text-xl font-semibold text-gray-900 flex items-center gap-1">
        <template v-if="value.valueRaw !== undefined">
          {{ value.value }}%
          <span class="text-xs text-gray-500">({{ value.valueRaw }})</span>
        </template>
        <template v-else>
          {{ value.value }}
        </template>
      </span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from "vue";

type MetricItem = {
  value: number;
  valueRaw?: number;
};

export default defineComponent({
  name: "MetricGroup",
  props: {
    data: {
      type: Object as PropType<Record<string, MetricItem>>,
      required: true,
    },
  },
});
</script>
