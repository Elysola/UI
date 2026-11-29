<template>
  <div class="space-y-10">
    <PageHeader
      title="Charts 图表"
      description="基于 SVG 的轻量图表组件族：折线/面积、柱状、环形与仪表盘，全部使用主题语义色，面向控制台资源监控与用量统计场景。"
    />

    <ComponentExample
      title="资源监控折线图"
      description="多系列时序数据，网格线、压缩刻度与图例；area 开启面积填充。"
      :code="codeLine"
    >
      <LineChart
        :series="resourceSeries"
        :labels="timeLabels"
        label="CPU 与内存使用率"
        area
        show-points
        :height="260"
      />
    </ComponentExample>

    <ComponentExample
      title="请求量柱状图"
      description="分组或堆叠两种模式；堆叠适合展示构成占比随时间的演变。"
      :code="codeBar"
    >
      <div class="space-y-3">
        <div class="flex items-center gap-2">
          <Button size="xs" :variant="stacked ? 'solid' : 'outline'" color="primary" @click="stacked = true">堆叠</Button>
          <Button size="xs" :variant="!stacked ? 'solid' : 'outline'" color="primary" @click="stacked = false">分组</Button>
        </div>
        <BarChart :series="requestSeries" :labels="dayLabels" :stacked="stacked" label="每日请求量" :height="240" />
      </div>
    </ComponentExample>

    <ComponentExample
      title="实例状态环形图"
      description="环形图带中心统计与百分比图例，适合集群实例状态分布。"
      :code="codeDonut"
    >
      <DonutChart
        :slices="instanceSlices"
        center-value="32"
        center-label="实例总数"
        label="实例状态分布"
        :size="180"
      />
    </ComponentExample>

    <ComponentExample
      title="容量仪表盘"
      description="240° 仪表盘带警告与临界阈值刻度，按使用率自动着色（绿/黄/红）。"
      :code="codeGauge"
    >
      <div class="flex flex-wrap items-end gap-8">
        <Gauge :value="42" caption="CPU 配额" label="CPU 配额使用率" />
        <Gauge :value="78" caption="内存配额" label="内存配额使用率" />
        <Gauge :value="93" caption="存储配额" label="存储配额使用率" />
      </div>
    </ComponentExample>

    <ApiTable :rows="apiRows" />

    <DocPageNav name="charts" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { BarChart, Button, DonutChart, Gauge, LineChart } from '@elysola/ui'

const timeLabels = ['00:00', '00:05', '00:10', '00:15', '00:20', '00:25', '00:30', '00:35', '00:40', '00:45', '00:50', '00:55']
const resourceSeries = [
  { name: 'CPU %', data: [42, 45, 58, 66, 51, 47, 74, 68, 55, 49, 52, 61] },
  { name: '内存 %', data: [30, 32, 34, 41, 48, 45, 52, 56, 51, 47, 44, 46] }
]

const dayLabels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const requestSeries = [
  { name: 'API 网关', data: [1200, 1900, 1500, 2100, 2400, 900, 800] },
  { name: '对象存储', data: [800, 1100, 950, 1300, 1500, 600, 500] }
]

const stacked = ref(true)

const instanceSlices = [
  { name: '运行中', value: 24 },
  { name: '启动中', value: 5 },
  { name: '已停止', value: 2 },
  { name: '异常', value: 1 }
]

const codeLine = `<LineChart
  :series="[
    { name: 'CPU %', data: [42, 45, 58, 66, 51] },
    { name: '内存 %', data: [30, 32, 34, 41, 48] }
  ]"
  :labels="['00:00', '00:05', '00:10', '00:15', '00:20']"
  area
  show-points
/>`

const codeBar = `<BarChart
  :series="series"
  :labels="['周一', '周二', '周三']"
  stacked   <!-- 或 false 分组并排 -->
/>`

const codeDonut = `<DonutChart
  :slices="[
    { name: '运行中', value: 24 },
    { name: '已停止', value: 2 }
  ]"
  center-value="26"
  center-label="实例总数"
/>`

const codeGauge = `<!-- warningAt / criticalAt 控制阈值着色 -->
<Gauge :value="78" warning-at="0.7" critical-at="0.9" caption="内存配额" />`

const apiRows = [
  { name: 'series / labels', type: 'ChartSeries[] / string[]', default: '[]', description: '折线与柱状图的数据系列与 x 轴分类标签。' },
  { name: 'area / smooth / show-points', type: 'boolean', default: 'false/true/false', description: 'LineChart 面积填充、曲线平滑与数据点标记。' },
  { name: 'stacked', type: 'boolean', default: 'false', description: 'BarChart 堆叠模式；支持负值双向堆叠。' },
  { name: 'zero-baseline', type: 'boolean', default: 'true', description: 'y 轴域始终包含零基线。' },
  { name: 'slices', type: 'DonutSlice[]', default: '[]', description: 'DonutChart 切片数据，支持 color 覆盖。' },
  { name: 'center-value / center-label', type: 'string', default: "''", description: '环形图中心的数值与说明文本。' },
  { name: 'value / min / max / unit', type: 'number / number / number / string', default: '0/0/100/%', description: 'Gauge 当前值、量程与单位后缀。' },
  { name: 'warning-at / critical-at', type: 'number', default: '0.7 / 0.9', description: 'Gauge 阈值比例：低于警告为绿色，超过临界为红色。' },
  { name: 'show-legend / show-x-axis / show-y-axis', type: 'boolean', default: 'true', description: '图例与坐标轴的显隐控制。' },
  { name: 'label', type: 'string', default: "''", description: 'SVG 的无障碍标签（role="img" aria-label）。' }
]
</script>
