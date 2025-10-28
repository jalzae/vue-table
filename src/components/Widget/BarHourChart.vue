<template>
  <div>
    <div class="flex items-center mb-4 space-x-2">
      <!-- Switcher -->
      <div class="flex p-1 bg-gray-100 rounded-xl">
        <button
          class="px-4 py-1.5 rounded-lg text-sm font-medium transition"
          :class="
            selected === 'Reads'
              ? 'bg-white text-primary shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          "
          @click="selected = 'Reads'"
        >
          {{ $t("Reads") }}
        </button>
        <button
          class="px-4 py-1.5 rounded-lg text-sm font-medium transition"
          :class="
            selected === 'Clicks'
              ? 'bg-white text-primary shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          "
          @click="selected = 'Clicks'"
        >
          {{ $t("Clicks") }}
        </button>
      </div>

      <span class="text-sm text-gray-600">{{ $t("by hour") }}</span>
    </div>

    <!-- Chart -->
    <div class="w-full h-96">
      <v-chart class="w-full h-full" :option="chartOptions" autoresize />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import { use } from "echarts/core";
import VChart from "vue-echarts";

// ECharts modules
import { CanvasRenderer } from "echarts/renderers";
import { BarChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
} from "echarts/components";

// register required modules
use([
  CanvasRenderer,
  BarChart,
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
]);

export default defineComponent({
  name: "HourlyReadsChart",
  components: { VChart },
  props: {
    chartData: {
      type: Object,
      default: () => ({
        reads: {},
        clicks: {}
      })
    }
  },
  data() {
    return {
      selected: "Reads",
      hours: [
        "08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00",
        "18:00","19:00","20:00","21:00","22:00","23:00","00:00","01:00","02:00","03:00",
        "04:00","05:00","06:00","07:00",
      ]
    };
  },
  computed: {
    processedData() {
      const readsData = this.hours.map(hour => {
        const hourData = this.chartData?.reads?.[hour];
        return hourData?.total || 0;
      });

      const clicksData = this.hours.map(hour => {
        const hourData = this.chartData?.clicks?.[hour];
        return hourData?.total || 0;
      });

      return { readsData, clicksData };
    },
    chartOptions() {
      const currentData = this.selected === 'Reads' ? this.processedData.readsData : this.processedData.clicksData;
      const seriesName = this.selected === 'Reads' ? this.$t('Reads') : this.$t('Clicks');
      const yAxisName = this.selected === 'Reads' ? this.$t('Total Reads Legend') : this.$t('Total Clicks Legend');
      
      return {
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          backgroundColor: "#000000",
          textStyle: { color: "#ffffff" },
          extraCssText: "border-radius: 8px; padding: 8px 12px;",
          formatter: (params: any) => {
            const item = params[0];
            const hour = item.name;
            const nextHourIndex = this.hours.indexOf(hour) + 1;
            const nextHour = this.hours[nextHourIndex] || "00:00";
            const translatedSeriesName = this.selected === 'Reads' ? this.$t('Reads') : this.$t('Clicks');
            return `${hour}-${nextHour}<br/>${item.value} ${translatedSeriesName}`;
          },
        },
        grid: { left: "5%", right: "5%", bottom: "10%", containLabel: true },
        xAxis: { type: "category", data: this.hours, axisLabel: { rotate: 45 } },
        yAxis: {
          type: "value",
          name: yAxisName,
          min: 0,
          nameLocation: "middle",
          nameGap: 40,
          nameRotate: 90,
          axisLabel: { margin: 10 },
        },
        series: [
          {
            name: seriesName,
            type: "bar",
            data: currentData,
            itemStyle: { 
              color: this.selected === 'Reads' ? "#ffecb8" : "#93c5fd", 
              borderRadius: [6, 6, 0, 0] 
            },
            emphasis: { 
              itemStyle: { 
                color: this.selected === 'Reads' ? "#FBBF24" : "#3b82f6", 
                borderRadius: [6, 6, 0, 0] 
              } 
            },
            barWidth: "70%",
            barCategoryGap: "10%",
          },
        ],
      };
    }
  }
});
</script>
