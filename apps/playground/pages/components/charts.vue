<template>
  <div class="scenario-page">
    <header class="scenario-intro">
      <h1>Charts 图表</h1>
      <p>从资源变化到容量风险，把监控数据放回它的使用场景。以下为同一集群的演示数据，不连接监控服务。</p>
    </header>

    <section class="scenario-section" aria-labelledby="resources-heading">
      <div class="scenario-toolbar">
        <div>
          <h2 id="resources-heading">资源使用趋势</h2>
          <p>production 集群 / {{ selectedRange.description }}</p>
        </div>
        <div class="scenario-actions" role="group" aria-label="资源趋势时间范围">
          <Button v-for="(range, index) in ranges" :key="range.name" size="sm"
            :variant="rangeIndex === index ? 'soft' : 'ghost'" color="neutral"
            :aria-pressed="rangeIndex === index" @click="rangeIndex = index">{{ range.name }}</Button>
        </div>
      </div>
      <div class="scenario-surface scenario-split">
        <div class="scenario-panel">
          <div class="scenario-chart" role="region" aria-label="资源趋势图，窄屏可横向滚动" tabindex="0">
            <LineChart :series="resourceSeries" :labels="selectedRange.labels" label="CPU 与内存使用率趋势，单位为百分比"
              :area="area" :show-points="points" :height="260" />
          </div>
        </div>
        <aside class="scenario-aside" aria-label="资源数据摘要">
          <h3>窗口内观测</h3>
          <dl class="scenario-readings">
            <div><dt>CPU 最新</dt><dd>{{ latestCpu }}%</dd></div>
            <div><dt>CPU 峰值</dt><dd>{{ peakCpu }}%</dd></div>
            <div><dt>内存最新</dt><dd>{{ latestMemory }}%</dd></div>
            <div><dt>采样点</dt><dd>{{ selectedRange.cpu.length }} 个</dd></div>
          </dl>
          <p class="scenario-note mt-5">{{ selectedRange.note }}</p>
        </aside>
      </div>
      <div class="scenario-options">
        <label><input v-model="area" type="checkbox" />面积填充</label>
        <label><input v-model="points" type="checkbox" />数据点</label>
      </div>
      <p class="scenario-note">纵轴为使用率（%），从零开始；不同时间窗口使用独立的固定样本。窄屏保留图表刻度大小，可横向查看。</p>
      <details class="scenario-code">
        <summary>查看折线与面积图代码</summary>
        <CodeBlock :code="codeLine" language="vue" />
      </details>
    </section>

    <section class="scenario-section" aria-labelledby="requests-heading">
      <div class="scenario-toolbar">
        <div>
          <h2 id="requests-heading">一周请求量</h2>
          <p>API 网关与对象存储 / 单位：次</p>
        </div>
        <div class="scenario-actions" role="group" aria-label="请求量展示方式">
          <Button size="sm" :variant="stacked ? 'soft' : 'ghost'" color="neutral" :aria-pressed="stacked" @click="stacked = true">堆叠</Button>
          <Button size="sm" :variant="!stacked ? 'soft' : 'ghost'" color="neutral" :aria-pressed="!stacked" @click="stacked = false">分组</Button>
        </div>
      </div>
      <div class="scenario-surface scenario-panel">
        <div class="scenario-chart" role="region" aria-label="一周请求量图，窄屏可横向滚动" tabindex="0">
          <BarChart :series="requestSeries" :labels="dayLabels" :stacked="stacked" label="API 网关与对象存储的每日请求量" :height="240" />
        </div>
      </div>
      <p class="scenario-note" role="status">{{ stacked ? '堆叠显示每日总量及服务构成。' : '分组显示同一天两个服务的请求量差异。' }}周五总量最高，为 3,900 次。</p>
      <details class="scenario-code">
        <summary>查看柱状图代码</summary>
        <CodeBlock :code="codeBar" language="vue" />
      </details>
    </section>

    <div class="scenario-pair">
      <section class="scenario-section" aria-labelledby="instances-heading">
        <h2 id="instances-heading">实例分布</h2>
        <div class="scenario-actions" role="group" aria-label="实例数据示例">
          <Button size="sm" :variant="!emptyInstances ? 'soft' : 'ghost'" color="neutral" :aria-pressed="!emptyInstances" @click="emptyInstances = false">已有实例</Button>
          <Button size="sm" :variant="emptyInstances ? 'soft' : 'ghost'" color="neutral" :aria-pressed="emptyInstances" @click="emptyInstances = true">空集群</Button>
        </div>
        <div class="scenario-surface scenario-panel">
          <DonutChart :slices="visibleSlices" :center-value="emptyInstances ? '0' : '32'" center-label="实例总数"
            :label="emptyInstances ? '空集群，没有实例' : '32 个实例的状态分布'" :size="160" :show-percentages="false" />
          <p class="scenario-note mt-5" role="status">{{ emptyInstances ? '尚无实例。创建实例后，这里会显示状态分布。' : '24 个运行中，5 个启动中，2 个已停止，1 个异常。先检查异常实例的事件与日志。' }}</p>
        </div>
        <details class="scenario-code">
          <summary>查看环形图代码</summary>
          <CodeBlock :code="codeDonut" language="vue" />
        </details>
      </section>

      <section class="scenario-section" aria-labelledby="quota-heading">
        <h2 id="quota-heading">容量与阈值</h2>
        <p class="scenario-note">使用率达到 70% 提醒关注，达到 90% 提醒扩容。状态同时用文字表达，不只依靠颜色。</p>
        <div class="scenario-surface quota-readings">
          <div v-for="quota in quotas" :key="quota.name" class="quota-row">
            <Gauge :value="quota.value" :width="112" :caption="quota.name" :label="`${quota.name}使用率 ${quota.value}%`" />
            <div>
              <span class="scenario-status" :style="{ color: quota.color }">{{ quota.status }}</span>
              <p class="scenario-note">{{ quota.note }}</p>
            </div>
          </div>
        </div>
        <details class="scenario-code">
          <summary>查看仪表盘代码</summary>
          <CodeBlock :code="codeGauge" language="vue" />
        </details>
      </section>
    </div>

    <div class="scenario-api" role="region" aria-label="组件 API 参考，窄屏可横向滚动" tabindex="0">
      <ApiTable :rows="apiRows" />
    </div>
    <DocPageNav name="charts" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { BarChart, Button, CodeBlock, DonutChart, Gauge, LineChart } from '@elysola/ui';

interface ResourceRange {
  name: string;
  description: string;
  labels: string[];
  cpu: number[];
  memory: number[];
  note: string;
}

const ranges: [ResourceRange, ResourceRange] = [
  {
    name: '近 1 小时', description: '09:00 至 09:55，每 5 分钟采样',
    labels: ['09:00', '09:05', '09:10', '09:15', '09:20', '09:25', '09:30', '09:35', '09:40', '09:45', '09:50', '09:55'],
    cpu: [42, 45, 58, 66, 51, 47, 74, 68, 55, 49, 52, 61],
    memory: [30, 32, 34, 41, 48, 45, 52, 56, 51, 47, 44, 46],
    note: '09:30 的 CPU 峰值为 74%，随后回落，未持续走高。',
  },
  {
    name: '近 24 小时', description: '昨日 12:00 至今日 10:00，每 2 小时采样',
    labels: ['12:00', '14:00', '16:00', '18:00', '20:00', '22:00', '00:00', '02:00', '04:00', '06:00', '08:00', '10:00'],
    cpu: [38, 48, 63, 81, 72, 50, 29, 22, 24, 35, 54, 59],
    memory: [42, 46, 51, 58, 61, 58, 49, 44, 42, 43, 48, 51],
    note: '昨日 18:00 的 CPU 峰值为 81%；夜间负载回落，内存变化较平稳。',
  },
];
const rangeIndex = ref(0);
const selectedRange = computed(() => ranges[rangeIndex.value] ?? ranges[0]);
const area = ref(true);
const points = ref(false);
const resourceSeries = computed(() => [
  { name: 'CPU %', data: selectedRange.value.cpu, color: 'var(--primary)' },
  { name: '内存 %', data: selectedRange.value.memory, color: 'var(--muted-foreground)' },
]);
const latestCpu = computed(() => selectedRange.value.cpu.at(-1));
const latestMemory = computed(() => selectedRange.value.memory.at(-1));
const peakCpu = computed(() => Math.max(...selectedRange.value.cpu));
const dayLabels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const requestSeries = [
  { name: 'API 网关', data: [1200, 1900, 1500, 2100, 2400, 900, 800], color: 'var(--primary)' },
  { name: '对象存储', data: [800, 1100, 950, 1300, 1500, 600, 500], color: 'var(--muted-foreground)' },
];
const stacked = ref(true);
const emptyInstances = ref(false);
const instanceSlices = [
  { name: '运行中', value: 24, color: 'var(--success)' },
  { name: '启动中', value: 5, color: 'var(--primary)' },
  { name: '已停止', value: 2, color: 'var(--muted-foreground)' },
  { name: '异常', value: 1, color: 'var(--destructive)' },
];
const visibleSlices = computed(() => emptyInstances.value ? [] : instanceSlices);
const quotas = [
  { name: 'CPU 配额', value: 42, status: '余量充足', color: 'var(--success)', note: '当前使用量低于提醒阈值。' },
  { name: '内存配额', value: 78, status: '接近上限', color: 'var(--warning)', note: '关注增长趋势，评估所需容量。' },
  { name: '存储配额', value: 93, status: '需要扩容', color: 'var(--destructive)', note: '清理过期数据或提高存储配额。' },
];

const codeLine = `<LineChart
  :series="[
    { name: 'CPU %', data: [42, 45, 58, 66, 51] },
    { name: '内存 %', data: [30, 32, 34, 41, 48] }
  ]"
  :labels="['09:00', '09:05', '09:10', '09:15', '09:20']"
  label="CPU 与内存使用率趋势"
  :area="true"
  :show-points="false"
/>`;
const codeBar = `<!-- stacked 为 true 时堆叠，为 false 时分组 -->
<BarChart
  :series="series"
  :labels="['周一', '周二', '周三']"
  :stacked="true"
  label="每日请求量"
/>`;
const codeDonut = `<DonutChart
  :slices="[
    { name: '运行中', value: 24, color: 'var(--success)' },
    { name: '已停止', value: 2, color: 'var(--muted-foreground)' }
  ]"
  center-value="26"
  center-label="实例总数"
  :show-percentages="false"
  label="实例状态分布"
/>`;
const codeGauge = `<Gauge
  :value="78"
  :warning-at="0.7"
  :critical-at="0.9"
  caption="内存配额"
  label="内存配额使用率 78%"
/>`;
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
  { name: 'label', type: 'string', default: "''", description: 'SVG 的无障碍标签（role="img" aria-label）。' },
];
</script>

<style src="../../src/scenario-demo.css"></style>
<style scoped>
.quota-readings {
  display: grid;
  padding: 0.5rem 1rem;
}
.quota-row {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  align-items: center;
  gap: 1rem;
  padding-block: 0.75rem;
}
.quota-row + .quota-row {
  border-top: 1px solid var(--border);
}
.quota-row .scenario-note {
  margin-top: 0.5rem;
}
</style>
