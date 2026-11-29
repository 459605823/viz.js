<script setup lang="ts">
import {useData, withBase} from 'vitepress';
import {computed, onBeforeUnmount, onMounted, ref, shallowRef, watch} from 'vue';
import type {Demo, DemoControl} from '../../examples/run-demo';

const props = defineProps<{demo: string; title: string}>();
const {isDark} = useData();
const fallback = computed(() => props.demo === 'globe' && !isDark.value ? 'globe-light' : props.demo);
const host = ref<HTMLElement>();
const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle');
const control = shallowRef<DemoControl>();
const value = ref(0);
const examples = import.meta.glob<{mount: (container: HTMLElement, staticPath: string, isDark: boolean) => Demo}>(
  '../../examples/{globe,quick-start,line,particle,marker,extrude-map,billboard,geo-mesh,scan,ripple}.ts',
);
let observer: IntersectionObserver | undefined;
let mountedDemo: Demo | undefined;
let active = false;

async function renderDemo() {
  if (!host.value || status.value !== 'idle')
    return;
  observer?.disconnect();
  status.value = 'loading';
  try {
    const {mount} = await examples[`../../examples/${props.demo}.ts`]();
    if (!active || !host.value)
      return;
    mountedDemo = mount(host.value, withBase('/'), isDark.value);
    const readyControl = await mountedDemo.ready;
    if (!active)
      return;
    control.value = readyControl;
    value.value = readyControl?.value ?? 0;
    status.value = 'ready';
  } catch {
    if (!active)
      return;
    mountedDemo?.dispose();
    host.value?.replaceChildren();
    status.value = 'error';
  }
}

function updateControl(event: Event) {
  value.value = (event.target as HTMLInputElement).valueAsNumber;
  control.value?.change(value.value);
}

watch(isDark, dark => mountedDemo?.setDarkTheme?.(dark));

onMounted(() => {
  active = true;
  if (host.value && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting))
        void renderDemo();
    });
    observer.observe(host.value);
  } else {
    void renderDemo();
  }
});

onBeforeUnmount(() => {
  active = false;
  observer?.disconnect();
  mountedDemo?.dispose();
});
</script>

<template>
  <figure class="viz-preview" :data-status="status">
    <div class="viz-preview-stage" :aria-busy="status === 'loading'">
      <img
        v-if="status !== 'ready'"
        class="viz-preview-fallback"
        :src="withBase(`/previews/${fallback}.webp`)"
        :alt="`${title}静态预览`"
      >
      <div
        ref="host"
        class="viz-preview-host"
        role="img"
        :aria-label="`${title} 3D 预览`"
        :aria-hidden="status !== 'ready'"
      />
    </div>
    <figcaption class="viz-preview-caption">
      <span role="status">
        <template v-if="status === 'error'">无法启动 3D 预览，已显示静态截图。</template>
        <template v-else-if="status === 'loading'">正在加载 3D 场景…</template>
        <template v-else-if="status === 'ready'">拖动旋转 · 滚动或双指缩放</template>
        <template v-else>{{ title }}</template>
      </span>
      <label v-if="control && status === 'ready'" class="viz-preview-control">
        {{ control.label }}
        <input type="range" :min="control.min" :max="control.max" :step="control.step" :value="value" @input="updateControl">
        <output>{{ value }}</output>
      </label>
    </figcaption>
  </figure>
</template>
