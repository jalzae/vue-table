<template>
  <WidgetBarChart :chartOption="chartOption" />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
export default defineComponent({
  data() {
    return {
      chartOption: {
        series: [
          {
            name: 'Total Pharmacies',
            data: [],
            type: 'bar',
            itemStyle: {
              color(params: any) {
                const colors = ['#FFE082', '#9575CD', '#B39DDB', '#66BB6A', '#F48FB1']
                return colors[params.dataIndex % colors.length]
              },
              borderRadius: [5, 5, 0, 0]
            },
            barWidth: '40%'
          }
        ]
      },
    }
});
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 400px;
  margin: 0 auto;
}
.chart {
  width: 100%;
  height: 100%;
}
</style>
