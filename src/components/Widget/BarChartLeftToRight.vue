<template>
  <div class="chart-container">
    <client-only>
      <e-charts
        ref="chart"
        :option="computedChartOption"
        :init-options="{ renderer: 'canvas' }"
        autoresize
        class="chart"
      />
    </client-only>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  props: {
    data: {
      type: Object,
      default: () => ({
        categories: [],
        data: [],
      }),
    },
    chartOption: {
      type: Object,
      default: null,
    },
  },

  computed: {
    computedChartOption() {
      if (this.chartOption) {
        return this.chartOption;
      }

      const hasData = this.data.categories && this.data.categories.length > 0;

      return {
        tooltip: {
          trigger: "axis",
          backgroundColor: "#000",
          borderWidth: 0,
          textStyle: {
            color: "#fff",
          },
          formatter: (params: any) => {
            if (params && params[0]) {
              const dataIndex = params[0].dataIndex;
              const pharmacyName = hasData
                ? this.data.categories[dataIndex]
                : this.$t("No data"); // ✅ Translasi
              const contactCount = params[0].value;
              return `<div style="padding: 8px;">
                        <div><strong>${pharmacyName}</strong></div>
                        <div>${this.$t("Contacts")}: ${contactCount}</div>
                      </div>`;
            }
            return "";
          },
        },
        grid: {
          left: "10%",
          right: "5%",
          bottom: "15%",
          top: "5%",
          containLabel: true,
        },
        xAxis: {
          type: "value",
          max: hasData ? Math.max(...this.data.data) : 1000,
          axisLine: {
            show: true,
            lineStyle: { color: "#999", width: 1 }
          },
          axisLabel: {
            color: "#333",
            fontSize: 12,
            formatter: function (value) {
              return Math.round(value); 
            }
          },
          splitLine: {
            show: true,
            lineStyle: { color: "#eee" }
          },
          name: this.$t("Contacts"),
          nameLocation: "middle",
          nameGap: 50,
          nameTextStyle: {
            color: "#333",
            fontSize: 14,
          },
        },

        yAxis: {
          type: "category",
          inverse: true,
          data: hasData ? this.data.categories : [this.$t("No Data")], // Translasi
          axisLine: {
            lineStyle: { color: "#ccc" },
          },
          axisLabel: {
            color: "#333",
            fontSize: 12,
          },
          name: this.$t("Pharmacies"), // ✅ Translasi
          nameLocation: "middle",
          nameGap: 110,
          nameTextStyle: {
            color: "#333",
            fontSize: 14,
          },
        },
        series: [
          {
            data: hasData ? this.data.data : [0],
            type: "bar",
            itemStyle: {
              color: function (params: any) {
                const colors = [
                  "#F2D237", // Yellow
                  "#53389E", // Purple
                  "#D6BBFB", // Light Purple
                  "#2CA977", // Green
                  "#A74051", // Pink
                ];
                return colors[params.dataIndex % colors.length];
              },
              borderRadius: [0, 5, 5, 0]
            },
            label: {
              show: true,
              position: "right", 
              formatter: "{c}",  
            },
            barWidth: "40%",
          },          
        ],
      };
    },
  },
});
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 400px;
}
.chart {
  width: 100%;
  height: 100%;
}
</style>
