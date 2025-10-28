<template>
  <div class="chart-container">
    <client-only>
      <e-charts
        v-if="chartOption"
        :option="chartOption"
        :init-options="{ renderer: 'canvas' }"
        autoresize
        class="chart"
      />
      <p v-else class="py-12 text-center text-gray-500">{{ $t('noData') }}</p>
    </client-only>
  </div>
</template>

<script lang="ts">
import { defineComponent, watch, ref } from 'vue';
import { useI18n } from 'vue-i18n';

export default defineComponent({
  name: 'WidgetLineChart',
  props: {
    data: {
      type: Object,
      default: () => ({ months: [], segments: [] })
    }
  },
  setup(props) {
    const chartOption = ref<any>(null);
    const { t } = useI18n(); // ✅ ambil fungsi translasi

    const colorMapping: Record<string, string> = {
      pharmacies: '#731912',
      suppliers: '#FEC84B',
      general_newsletter: '#2CA977',
      pharmacy_customers: '#53389E',
      community: '#1E2842',
      pharmacy_database: '#7B61FF',
      apothekendatenbanken: '#7B61FF'
    };

    const getSegmentColor = (segmentName: string): string => {
      const normalizedName = segmentName.toLowerCase().replace(/\s+/g, '_');
      return colorMapping[normalizedName] || '#666666';
    };

    const buildOption = () => {
      const { months, segments } = props.data;

      if (!months.length || !segments.length) {
        chartOption.value = null;
        return;
      }

      chartOption.value = {
        tooltip: { 
          trigger: 'axis',
          formatter: (params: any) => {
            let tooltip = `${params[0].axisValue}<br/>`;
            params.forEach((item: any) => {
              tooltip += `<span style="display:inline-block;margin-right:5px;border-radius:50%;width:10px;height:10px;background:${item.color};"></span>`;
              tooltip += `${item.seriesName}: ${item.value}<br/>`;
            });
            return tooltip;
          }
        },
        legend: { 
          data: segments.map(s => ({
            name: t(s.name), // ✅ translate di sini
            icon: 'circle',
            textStyle: { color: '#333' }
          })), 
          right: 10,
          top: 24,
          itemWidth: 14,
          itemHeight: 14,
          formatter: (name: string) => `{circle|} ${name}`, // karena sudah ditranslate di atas
          textStyle: {
            rich: {
              circle: {
                color: '#333',
                fontSize: 16
              }
            }
          }
        },
        grid: { left: 40, right: 20, top: 60, bottom: 40 },
        xAxis: { 
          type: 'category', 
          data: months.map(m => t(m)),
          name: t('months')
        },
        yAxis: { 
          type: 'value', 
        },
        series: segments.map(s => ({
          name: t(s.name),
          type: 'line',
          data: s.data,
          smooth: true,
          lineStyle: { color: s.color },
          itemStyle: { color: getSegmentColor(s.name) },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(115, 25, 18, 0.1)' },
                { offset: 1, color: 'rgba(0, 0, 0, 0)' }
              ]
            }
          },
          showSymbol: false,
        }))
      };
    };

    watch(() => props.data, buildOption, { immediate: true });

    return { chartOption };
  }
});
</script>


<style scoped>
.chart-container { 
  width: 100%; 
  height: 300px; 
}
.chart { 
  width: 100%; 
  height: 100%; 
}
</style>
