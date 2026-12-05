<template>
  <div class="scenario-page">
    <header class="scenario-intro">
      <h1>Terminal 终端输出</h1>
      <p>让构建过程可读，也让结果可追溯。保留命令行的颜色与文本格式，用于流水线、部署任务和执行日志。</p>
    </header>

    <section class="scenario-section" aria-labelledby="build-heading">
      <div class="scenario-toolbar">
        <div>
          <h2 id="build-heading">一次生产构建</h2>
          <p>演示任务 #1284 / web-console / production</p>
        </div>
        <div class="scenario-actions">
          <Button size="sm" :disabled="buildComplete" @click="advanceBuild">
            {{ buildStep === 0 ? '开始构建' : buildComplete ? '构建已完成' : '执行下一阶段' }}
          </Button>
          <Button size="sm" variant="ghost" color="neutral" @click="resetBuild">重置任务</Button>
        </div>
      </div>

      <div class="build-workspace scenario-surface">
        <ol class="build-stages" aria-label="构建阶段">
          <li v-for="(stage, index) in buildStages" :key="stage.name" :data-state="index < buildStep ? 'complete' : 'pending'">
            <span class="build-stage-marker" aria-hidden="true">{{ index < buildStep ? '✓' : index + 1 }}</span>
            <div>
              <span class="build-stage-name">{{ stage.name }}</span>
              <span class="build-stage-detail">{{ index < buildStep ? stage.duration : '等待执行' }}</span>
            </div>
          </li>
        </ol>
        <div class="build-output">
          <Terminal
            :content="buildOutput"
            title="web-console / build #1284"
            height="21rem"
            :show-cursor="buildStep > 0 && !buildComplete"
            :show-line-numbers="showLineNumbers"
            :wrap="wrapOutput"
            empty-text="等待开始构建。点击「开始构建」查看输出。"
            copyable
            auto-scroll
          />
        </div>
      </div>

      <div class="scenario-toolbar">
        <div class="scenario-options">
          <label><input v-model="showLineNumbers" type="checkbox" />显示行号</label>
          <label><input v-model="wrapOutput" type="checkbox" />长行换行</label>
        </div>
        <p role="status" class="scenario-status" :style="{ color: buildComplete ? 'var(--success)' : 'var(--muted-foreground)' }">
          {{ buildComplete ? '构建成功，产物已上传' : `已完成 ${buildStep} / ${buildStages.length} 个阶段` }}
        </p>
      </div>
      <p class="scenario-note">每次点击执行一个阶段，无真实命令或网络请求。上翻输出可暂停自动跟随；复制时会移除 ANSI 控制序列。</p>
      <details class="scenario-code">
        <summary>查看构建输出的接入代码</summary>
        <CodeBlock :code="codeBuild" language="vue" />
      </details>
    </section>

    <section class="scenario-section" aria-labelledby="format-heading">
      <div>
        <h2 id="format-heading">保留命令行的表达方式</h2>
        <p class="scenario-note">状态用颜色提示，重点用字重表达。下方直接展示相同解析器处理的颜色与文本属性。</p>
      </div>
      <Terminal :content="colorDemo" title="ANSI / rendering reference" height="13rem" show-line-numbers wrap />
      <details class="scenario-code">
        <summary>查看 ANSI 格式示例</summary>
        <CodeBlock :code="codeColors" language="vue" />
      </details>
    </section>

    <section class="scenario-section" aria-labelledby="empty-heading">
      <h2 id="empty-heading">任务尚未产生输出</h2>
      <p class="scenario-note">空状态说明下一步，而不是显示一个没有上下文的空窗口。终端只负责渲染内容，不连接 Shell，也不解释光标移动指令。</p>
      <Terminal content="" title="新建部署任务" height="7rem" :copyable="false" empty-text="尚无输出。启动部署后，日志将在这里显示。" />
    </section>

    <div class="scenario-api" role="region" aria-label="组件 API 参考，窄屏可横向滚动" tabindex="0">
      <ApiTable :rows="apiRows" />
    </div>
    <DocPageNav name="terminal" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Button, CodeBlock, Terminal } from '@elysola/ui';

const ESC = '\x1b';
const bold = (text: string) => `${ESC}[1m${text}${ESC}[22m`;
const green = (text: string) => `${ESC}[32m${text}${ESC}[39m`;
const yellow = (text: string) => `${ESC}[33m${text}${ESC}[39m`;
const cyan = (text: string) => `${ESC}[36m${text}${ESC}[39m`;

const buildStages = [
  {
    name: '安装依赖', duration: '412 ms',
    output: `${cyan('$')} bun install --frozen-lockfile\n${green('✓')} Lockfile verified; dependencies installed in ${bold('412ms')}`,
  },
  {
    name: '构建应用', duration: '7.51 s',
    output: `${cyan('$')} bun run build\n${green('✓')} 3016 modules transformed\n${yellow('!')} vendor-charts exceeds 500 kB; consider splitting this chunk\n${green('✓')} Built in ${bold('7.51s')}`,
  },
  {
    name: '运行测试', duration: '3.14 s',
    output: `${cyan('$')} bun run test\n${green('✓')} 294 tests passed ${bold('(3.14s)')}`,
  },
  {
    name: '上传产物', duration: '12.4 s',
    output: `${cyan('$')} docker push registry.elysola.org/web-console:v1.5.0\n${green('✓')} Pushed digest sha256:9f2c\n\n${bold(green('Build completed. Ready to deploy.'))}`,
  },
];

const buildStep = ref(0);
const showLineNumbers = ref(false);
const wrapOutput = ref(true);
const buildComplete = computed(() => buildStep.value === buildStages.length);
const buildOutput = computed(() => buildStages.slice(0, buildStep.value)
  .map((stage) => stage.output).join('\n\n'));

const advanceBuild = () => {
  if (!buildComplete.value) {
    buildStep.value += 1;
  }
};

const resetBuild = () => {
  buildStep.value = 0;
};

const colorDemo = [
  `${ESC}[38;5;196m■ 196 red${ESC}[0m  ${ESC}[38;5;46m■ 46 green${ESC}[0m  ${ESC}[38;5;27m■ 27 blue${ESC}[0m  ${ESC}[38;5;226m■ 226 yellow${ESC}[0m`,
  `${ESC}[38;2;112;172;254m■ rgb(112,172,254)${ESC}[0m  ${ESC}[38;2;166;227;161m■ rgb(166,227,161)${ESC}[0m`,
  `${ESC}[41m white on red bg ${ESC}[0m ${ESC}[44m white on blue bg ${ESC}[0m`,
  `${ESC}[1mbold${ESC}[0m ${ESC}[2mdim${ESC}[0m ${ESC}[3mitalic${ESC}[0m ${ESC}[4munderline${ESC}[0m ${ESC}[9mstrikethrough${ESC}[0m`,
].join('\n');

const codeBuild = `<Terminal
  :content="buildOutput"
  title="web-console / build #1284"
  height="21rem"
  :show-cursor="isRunning"
  :show-line-numbers="showLineNumbers"
  :wrap="wrapOutput"
  empty-text="等待开始构建。"
  copyable
  auto-scroll
/>`;

const codeColors = `<Terminal :content="colorOutput" show-line-numbers />

// content supports xterm 256-color, 24-bit RGB and text attributes:
// \\x1b[38;5;196m  → 256 色索引
// \\x1b[38;2;112;172;254m → 真彩色
// \\x1b[1m / [4m / [9m → 粗体 / 下划线 / 删除线`;

const apiRows = [
  { name: 'content', type: 'string', default: "''", description: '完整输出内容，可包含 ANSI 转义序列；非 SGR 序列（光标移动等）自动剥离。' },
  { name: 'title', type: 'string', default: "'Terminal'", description: '头部标题栏文案，可用 title 插槽覆盖。' },
  { name: 'height', type: 'string', default: "'20rem'", description: '固定可视高度，内部滚动。' },
  { name: 'show-line-numbers', type: 'boolean', default: 'false', description: '显示行号栏。' },
  { name: 'copyable', type: 'boolean', default: 'true', description: '复制按钮，复制剥离 ANSI 序列后的纯文本。' },
  { name: 'auto-scroll', type: 'boolean', default: 'true', description: '内容增长时自动跟随滚动到底部；用户上翻后暂停跟随。' },
  { name: 'wrap', type: 'boolean', default: 'false', description: '长行折行而非横向滚动。' },
  { name: 'show-cursor', type: 'boolean', default: 'false', description: '末尾渲染闪烁光标，适合流式进行中的输出。' },
  { name: 'empty-text', type: 'string', default: "'No output'", description: '空内容占位文案。' },
  { name: 'parseAnsi / stripAnsi', type: 'function', default: '—', description: '导出的解析工具：转为结构化行或剥离全部序列。' },
];
</script>

<style src="../../src/scenario-demo.css"></style>
<style scoped>
.build-workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}
.build-stages {
  display: grid;
  gap: 1.5rem;
  margin: 0;
  padding: 1.5rem;
  list-style: none;
}
.build-stages li {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  color: var(--muted-foreground);
}
.build-stage-marker {
  display: grid;
  width: 1.75rem;
  height: 1.75rem;
  flex-shrink: 0;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 50%;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
.build-stages li[data-state='complete'] .build-stage-marker {
  border-color: var(--success);
  color: var(--success);
}
.build-stage-name {
  display: block;
  color: var(--foreground);
  font-size: 0.875rem;
  font-weight: 500;
}
.build-stage-detail {
  display: block;
  margin-top: 0.125rem;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
.build-output {
  min-width: 0;
  padding: 0 0.75rem 0.75rem;
}
@media (min-width: 1100px) {
  .build-workspace {
    grid-template-columns: 10.5rem minmax(0, 1fr);
  }
  .build-stages {
    align-content: start;
    padding-inline: 1.25rem;
  }
  .build-output {
    padding: 0.75rem 0.75rem 0.75rem 0;
  }
}
@media (max-width: 1099px) and (min-width: 600px) {
  .build-stages {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.75rem;
    padding: 1rem;
  }
  .build-stages li {
    gap: 0.5rem;
  }
}
@media (max-width: 599px) {
  .build-stages {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    padding: 1rem;
  }
}
</style>
