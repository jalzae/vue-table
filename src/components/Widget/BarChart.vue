<template>
  <div class="chart-container">
    <client-only>
      <e-charts
        ref=refOption
        :option="optionWithI18n"
        :init-options="{ renderer: 'canvas' }"
        autoresize
        class="chart"
      />
    </client-only>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'LocalizedBarChart',

  props: {
    usePercentage: { type: Boolean, default: false },
    useDetailPercent: { type: Boolean, default: false },
    useFormatHtml : { type: String, default: false},
    chartOption: { type: Object, required: true },
    total: { type: Number, required: false},
    refOption: { type: Object } 
  },

  computed: {
    optionWithI18n(): Record<string, any> {
      // biar reaktif ketika locale berubah
      void (this as any).$i18n?.locale

      const opt = JSON.parse(JSON.stringify(this.chartOption || {}))
      const vm = this as any
      const formatNumber = (num: number) => num.toLocaleString('id-ID')

      const translateLabel = (label: any) => {
        return this.$t(label)
      }

      let allValues: number[] = []

      if (opt?.series) {
        const seriesArr = Array.isArray(opt.series) ? opt.series : [opt.series]
        seriesArr.forEach(s => {
          if (s.type === 'pie') {
            s.label = {
              ...s.label,
              formatter: (params) => {
                const percent = Math.round((params.value / this.total) * 100) // tanpa koma
                return (
                  `{val|${params.value} (${percent}%)}\n` +
                  `{dot|●}{name|${params.name}}`
                )
              },
              rich: {
                dot: { fontSize: 28, padding: [0, 6, 0, 0], color: 'inherit' },
                val: { fontSize: 14, fontWeight: 'bold', color: '#333' },
                name: { fontSize: 14, color: '#666' }
              }
            }
          }
        })
        opt.series = seriesArr
      }


      // title translate
      if (opt?.title) {
        const applyTitle = (t: any) => {
          if (t?.text) t.text = translateLabel(t.text)
          if (t?.subtext) t.subtext = translateLabel(t.subtext)
          return t
        }
        opt.title = Array.isArray(opt.title)
          ? opt.title.map(applyTitle)
          : applyTitle(opt.title)
      }

      if (opt?.series) {
        const seriesArr = Array.isArray(opt.series) ? opt.series : [opt.series]
        allValues = seriesArr.flatMap((s: any) =>
          Array.isArray(s.data) ? s.data.map((d: any) => (typeof d === 'number' ? d : d?.value ?? 0)) : []
        )
      }
      const maxValue = allValues.length ? Math.max(...allValues) : 0

      // xAxis translate
      if (opt?.xAxis) {
        const applyXAxis = (x: any) => {
          if (Array.isArray(x?.data)) x.data = x.data.map(translateLabel)
          if (x?.name) x.name = translateLabel(x.name)

          if (!x.axisLabel) x.axisLabel = {}
          // biar tidak hilang di resolusi kecil
          x.axisLabel = {
            ...x.axisLabel,
            interval: 0,       // tampilkan semua label
            hideOverlap: true    
          }
          return x
        }

        opt.xAxis = Array.isArray(opt.xAxis)
          ? opt.xAxis.map(applyXAxis)
          : applyXAxis(opt.xAxis)
      }

      // yAxis translate + number format
      if (opt?.yAxis) {
        const applyYAxis = (y: any) => {
          if (y?.name) y.name = translateLabel(y.name)
          if (!y.axisLabel) y.axisLabel = {}
          y.axisLabel.formatter = (val: number) => {
            return vm.usePercentage ? `${val}%` : formatNumber(Math.round(val))
          }
          if (!vm.usePercentage && maxValue > 0) {
            const interval = Math.ceil(maxValue / 5)
            y.interval = interval
            y.max = interval * 4
          }

          if (vm.usePercentage) {
            y.min = 0
            y.max = 100
            y.interval = 20
          }
          return y
        }
        opt.yAxis = Array.isArray(opt.yAxis) ? opt.yAxis.map(applyYAxis) : applyYAxis(opt.yAxis)
      }


      // series name translate
      if (opt?.series) {
        opt.series = Array.isArray(opt.series) ? opt.series : [opt.series]
        opt.series = opt.series.map((s: any) => {
          if (s?.name) s.name = translateLabel(s.name)
          return s
        })
      }

      // tooltip override
      opt.tooltip = {
        ...opt.tooltip,
        trigger: 'item', 
        backgroundColor: '#000',
        borderWidth: 0,
        textStyle: { color: '#fff' },
        formatter: (params: any) => {
          const p = Array.isArray(params) ? params[0] : params
          const translatedName = translateLabel(p?.name)
          const seriesName = translateLabel(p?.seriesName)
          const valueSuffix = vm.usePercentage ? '%' : ''
          const formatHtml = this.useFormatHtml != '' ? this.useFormatHtml :          
            this.useDetailPercent ? 
              `<div style="padding: 8px;">
                  <div><strong>${translatedName}</strong></div>
                  <div>${seriesName}: ${formatNumber(params?.value)} (${formatNumber(params?.percent)}${valueSuffix}) </div>
                </div>
              `
            : `
                <div style="padding: 8px;">
                  <div><strong>${translatedName}</strong></div>
                  <div>${seriesName}: ${formatNumber(params?.value)}${valueSuffix}</div>
                </div>
              `

          return formatHtml;
        }
      }

      return opt
    }
  }
})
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
