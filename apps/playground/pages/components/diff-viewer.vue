<template>
  <div class="space-y-12">
    <div>
      <h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">DiffViewer 差异对比</h1>
      <p class="mt-2 text-base text-slate-600 dark:text-slate-400">
        面向配置漂移、发布审查与基础设施变更的行级文本对比组件。支持统一视图与左右分屏，长段未变更内容自动折叠为间隙标记，行号与增删统计齐备。底层 <code>diffLines</code> 算法可独立使用。
      </p>
    </div>

    <ComponentExample title="统一视图：部署配置变更">
      <template #description>
        典型的 Kubernetes 部署清单变更：副本数、镜像版本与资源限额。未变更的长上下文自动折叠。
      </template>
      <DiffViewer
        :old-text="deploymentBefore"
        :new-text="deploymentAfter"
        old-label="生产环境 v1.4.2"
        new-label="待发布 v1.5.0"
      />
    </ComponentExample>

    <ComponentExample title="分屏视图：环境配置对比">
      <template #description>
        <code>mode="split"</code> 将删除与新增左右配对，适合审核配置项的逐行差异。
      </template>
      <DiffViewer
        :old-text="nginxBefore"
        :new-text="nginxAfter"
        mode="split"
        old-label="nginx.conf（当前）"
        new-label="nginx.conf（提议）"
        :context-lines="2"
      />
    </ComponentExample>

    <ComponentExample title="无变更状态">
      <template #description>
        两侧文本一致时给出明确的空态，而不是空白。
      </template>
      <DiffViewer
        :old-text="nginxBefore"
        :new-text="nginxBefore"
        old-label="版本 A"
        new-label="版本 B"
      />
    </ComponentExample>
  </div>
</template>

<script setup lang="ts">
const deploymentBefore = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: gateway-api
  namespace: production
  labels:
    app: gateway-api
    tier: edge
spec:
  replicas: 3
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    spec:
      containers:
        - name: gateway
          image: registry.elysola.org/gateway:v1.4.2
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              cpu: 500m
              memory: 512Mi
          env:
            - name: LOG_LEVEL
              value: info`

const deploymentAfter = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: gateway-api
  namespace: production
  labels:
    app: gateway-api
    tier: edge
spec:
  replicas: 5
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    spec:
      containers:
        - name: gateway
          image: registry.elysola.org/gateway:v1.5.0
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              cpu: 1000m
              memory: 1Gi
          env:
            - name: LOG_LEVEL
              value: debug
            - name: TRACE_SAMPLE_RATE
              value: "0.1"`

const nginxBefore = `worker_processes 2;

events {
    worker_connections 1024;
}

http {
    upstream backend {
        server 10.0.1.11:8080;
        server 10.0.1.12:8080;
    }

    server {
        listen 80;
        server_name console.elysola.org;

        location / {
            proxy_pass http://backend;
            proxy_set_header Host $host;
        }
    }
}`

const nginxAfter = `worker_processes auto;

events {
    worker_connections 4096;
}

http {
    upstream backend {
        least_conn;
        server 10.0.1.11:8080;
        server 10.0.1.12:8080;
        server 10.0.1.13:8080;
    }

    server {
        listen 443 ssl;
        server_name console.elysola.org;

        location / {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}`
</script>
