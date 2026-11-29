<script setup lang="ts">
import {withBase} from 'vitepress';
import DemoPreview from './DemoPreview.vue';
</script>

<template>
  <main class="viz-home">
    <div class="viz-home-shell">
      <section class="viz-hero" aria-labelledby="home-title">
        <div class="viz-hero-copy">
          <p class="viz-hero-label">
            THREE.JS / 3D 可视化 SDK
          </p>
          <h1 id="home-title">
            Viz<span>.</span>js
          </h1>
          <p class="viz-hero-heading">
            构建 Web 3D 数据场景
          </p>
          <p class="viz-hero-description">
            用 TypeScript 搭建场景、加载数据，并组合地图、飞线、粒子和标记。
          </p>
          <div class="viz-hero-actions">
            <a class="viz-primary" :href="withBase('/guide/quick-start.html')">快速上手 <span aria-hidden="true">↗</span></a>
            <a class="viz-secondary" :href="withBase('/components/')">浏览组件 <span aria-hidden="true">→</span></a>
          </div>
        </div>
        <div class="viz-hero-visual">
          <div class="viz-hero-visual-heading">
            <span>地球与飞线</span><span>GeoMesh / Line</span>
          </div>
          <DemoPreview demo="globe" title="地球与飞线" />
        </div>
      </section>
      <section class="viz-home-index" aria-label="文档目录">
        <a :href="withBase('/guide/concepts.html')">
          <strong>核心概念 <span aria-hidden="true">↗</span></strong>
          <span>场景、相机、管理器与组件生命周期</span>
        </a>
        <a :href="withBase('/components/')">
          <strong>组件演示 <span aria-hidden="true">↗</span></strong>
          <span>8 个实时场景与 TypeScript 源码</span>
        </a>
        <a :href="withBase('/reference/')">
          <strong>API 参考 <span aria-hidden="true">↗</span></strong>
          <span>常用接口、配置类型与方法签名</span>
        </a>
      </section>
    </div>
  </main>
</template>
