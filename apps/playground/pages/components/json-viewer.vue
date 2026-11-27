<template>
  <div class="space-y-12">
    <div>
      <h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">JsonViewer JSON 查看器</h1>
      <p class="mt-2 text-base text-slate-600 dark:text-slate-400">
        面向 API 响应、资源清单与配置审查的只读 JSON 树：可折叠节点、类型着色、叶子值一键复制。与 CodeBlock 互补——CodeBlock 展示文本，JsonViewer 展示结构。
      </p>
    </div>

    <ComponentExample title="Kubernetes 资源清单">
      <template #description>
        节点默认展开一层，折叠时显示键数预览。适合审计资源的期望状态。
      </template>
      <JsonViewer :data="deploymentManifest" root-name="deployment" :initial-expand-depth="1" copyable max-height="24rem" />
    </ComponentExample>

    <ComponentExample title="API 响应（深层展开）">
      <template #description>
        <code>:initial-expand-depth="10"</code> 全量展开，适合体量较小的响应体。
      </template>
      <JsonViewer :data="apiResponse" root-name="response" :initial-expand-depth="10" copyable />
    </ComponentExample>

    <ComponentExample title="原始值与边界情况">
      <template #description>
        根节点可以是任意 JSON 值，包括原始类型、数组与 null。
      </template>
      <div class="grid gap-4 md:grid-cols-3">
        <JsonViewer :data="[1, 'two', null, true]" root-name="array" :initial-expand-depth="2" />
        <JsonViewer :data="42" root-name="answer" />
        <JsonViewer :data="null" root-name="nothing" />
      </div>
    </ComponentExample>
  </div>
</template>

<script setup lang="ts">
const deploymentManifest = {
  apiVersion: 'apps/v1',
  kind: 'Deployment',
  metadata: {
    name: 'gateway-api',
    namespace: 'production',
    labels: { app: 'gateway-api', tier: 'edge' },
    annotations: {
      'deployment.kubernetes.io/revision': '42',
      'elysola.org/owner': 'space-ops'
    }
  },
  spec: {
    replicas: 5,
    revisionHistoryLimit: 5,
    strategy: {
      type: 'RollingUpdate',
      rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
    },
    template: {
      spec: {
        containers: [
          {
            name: 'gateway',
            image: 'registry.elysola.org/gateway:v1.5.0',
            ports: [
              { containerPort: 8080, protocol: 'TCP' },
              { containerPort: 9090, protocol: 'TCP' }
            ],
            resources: {
              requests: { cpu: '250m', memory: '256Mi' },
              limits: { cpu: '1000m', memory: '1Gi' }
            },
            env: [
              { name: 'LOG_LEVEL', value: 'debug' },
              { name: 'TRACE_SAMPLE_RATE', value: '0.1' }
            ]
          }
        ],
        nodeSelector: { 'kubernetes.io/os': 'linux' },
        tolerations: []
      }
    }
  },
  status: {
    availableReplicas: 5,
    readyReplicas: 5,
    updatedReplicas: 5,
    conditions: [
      { type: 'Available', status: 'True', reason: 'MinimumReplicasAvailable' },
      { type: 'Progressing', status: 'True', reason: 'NewReplicaSetAvailable' }
    ]
  }
}

const apiResponse = {
  data: {
    nodes: [
      { name: 'node-sh-01', cpu: 0.42, memory: 0.61, ready: true },
      { name: 'node-sh-02', cpu: 0.38, memory: 0.55, ready: true },
      { name: 'node-sh-03', cpu: 0.91, memory: 0.87, ready: true }
    ],
    summary: { total: 3, ready: 3, degraded: 1 }
  },
  meta: {
    requestId: 'req-7f3a2c',
    durationMs: 12,
    cached: false
  }
}
</script>
