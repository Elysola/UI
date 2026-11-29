<template>
  <div class="space-y-10">
    <PageHeader
      title="Terminal 终端输出"
      description="解析 ANSI 转义序列的终端输出渲染器：支持 16/256/真彩色、粗体下划线等文本属性，面向构建日志、CI 流水线与任务执行输出。"
    />

    <ComponentExample
      title="CI 构建输出"
      description="典型的彩色构建日志，包含状态符号着色、加粗阶段标题与耗时高亮。"
      :code="codeBuild"
    >
      <div class="space-y-4">
        <div class="flex items-center gap-2">
          <Button size="xs" variant="solid" color="primary" @click="appendBuildStep">追加构建步骤</Button>
          <Button size="xs" variant="ghost" color="neutral" @click="resetBuild">重置</Button>
        </div>
        <Terminal
          :content="buildOutput"
          title="pipeline — build #1284"
          height="18rem"
          show-cursor
          copyable
          auto-scroll
        />
      </div>
    </ComponentExample>

    <ComponentExample
      title="256 色与真彩色"
      description="支持 xterm 256 色索引与 24 位 RGB 真彩色序列，背景色同步渲染。"
      :code="codeColors"
    >
      <Terminal :content="colorDemo" title="color capabilities" height="12rem" show-line-numbers />
    </ComponentExample>

    <ApiTable :rows="apiRows" />

    <DocPageNav name="terminal" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Button, Terminal } from '@elysola/ui'

const ESC = '\x1b'
const bold = (text: string) => `${ESC}[1m${text}${ESC}[22m`
const green = (text: string) => `${ESC}[32m${text}${ESC}[39m`
const red = (text: string) => `${ESC}[31m${text}${ESC}[39m`
const yellow = (text: string) => `${ESC}[33m${text}${ESC}[39m`
const cyan = (text: string) => `${ESC}[36m${text}${ESC}[39m`

const initialBuild = [
  `${ESC}[1m${ESC}[34m::${ESC}[0m${ESC}[1m Pipeline #1284 — deploy/production${ESC}[0m`,
  '',
  `${cyan('$')} bun install --frozen-lockfile`,
  `${green('✓')} dependencies resolved in ${bold('412ms')}`,
  '',
  `${cyan('$')} bun run build`,
  `${green('✓')} 3016 modules transformed`,
  `${yellow('⚠')} chunk vendor-charts exceeds 500 kB after minification`,
  `${green('✓')} built in ${bold('7.51s')}`,
  ''
].join('\n')

const buildOutput = ref(initialBuild)

const steps = [
  `${cyan('$')} bun run test`,
  `${green('✓')} 231 tests passed ${bold('(3.14s)')}`,
  `${cyan('$')} docker push registry.elysola.org/app:v1.5.0`,
  `${red('✗')} layer push failed: connection reset, retrying…`,
  `${green('✓')} pushed digest sha256:9f2c in ${bold('12.4s')}`
]

let stepIndex = 0
function appendBuildStep() {
  if (stepIndex >= steps.length) {
    stepIndex = 0
  }
  const step = steps[stepIndex]
  stepIndex += 1
  buildOutput.value = `${buildOutput.value}${step}\n`
}

function resetBuild() {
  buildOutput.value = initialBuild
  stepIndex = 0
}

const colorDemo = [
  `${ESC}[38;5;196m■ 196 red${ESC}[0m  ${ESC}[38;5;46m■ 46 green${ESC}[0m  ${ESC}[38;5;27m■ 27 blue${ESC}[0m  ${ESC}[38;5;226m■ 226 yellow${ESC}[0m`,
  `${ESC}[38;2;112;172;254m■ rgb(112,172,254)${ESC}[0m  ${ESC}[38;2;166;227;161m■ rgb(166,227,161)${ESC}[0m`,
  `${ESC}[41m white on red bg ${ESC}[0m ${ESC}[44m white on blue bg ${ESC}[0m`,
  `${ESC}[1mbold${ESC}[0m ${ESC}[2mdim${ESC}[0m ${ESC}[3mitalic${ESC}[0m ${ESC}[4munderline${ESC}[0m ${ESC}[9mstrikethrough${ESC}[0m`
].join('\n')

const codeBuild = `<Terminal
  :content="buildOutput"
  title="pipeline — build #1284"
  height="18rem"
  show-cursor
  copyable
  auto-scroll
/>`

const codeColors = `<Terminal :content="colorOutput" show-line-numbers />

// content supports xterm 256-color, 24-bit RGB and text attributes:
// \\x1b[38;5;196m  → 256 色索引
// \\x1b[38;2;112;172;254m → 真彩色
// \\x1b[1m / [4m / [9m → 粗体 / 下划线 / 删除线`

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
  { name: 'parseAnsi / stripAnsi', type: 'function', default: '—', description: '导出的解析工具：转为结构化行或剥离全部序列。' }
]
</script>
