# 快速上手

用 Viz.js 创建一个可旋转的 3D 立方体。这个示例适用于 npm 发布版。

<DemoPreview demo="quick-start" title="旋转立方体" />

## 创建项目

使用 Node.js 22 和 pnpm 创建一个 Vite + TypeScript 项目。

```sh
pnpm create vite@5 my-viz --template vanilla-ts
cd my-viz
pnpm add @f80975/viz.js@0.3.23 three@0.164.1 gsap@3.12.5 postprocessing@6.36.3
```

`postprocessing@6.36.3` 与示例中的 Three.js 版本兼容。npm 版本 `0.3.23` 会在初始化时请求 Draco 解码器。将 Three.js 自带的解码器复制到 Vite 的静态资源目录。

```sh
node -e "require('node:fs').cpSync('node_modules/three/examples/jsm/libs/draco/gltf', 'public/draco/gltf', {recursive: true})"
```

## 渲染第一个场景

把 `src/main.ts` 替换为下面的代码。给容器设置高度，确保渲染器能取得有效尺寸。

```ts
import {THREE, Viz} from '@f80975/viz.js';

const container = document.querySelector<HTMLElement>('#app')!;
container.style.height = 'min(65vh, 480px)';

const viz = new Viz({
  container,
  scene: {background: new THREE.Color('#081512')},
  camera: {position: new THREE.Vector3(3, 2, 5)},
});

const geometry = new THREE.BoxGeometry(1.6, 1.6, 1.6);
const material = new THREE.MeshNormalMaterial();
const cube = new THREE.Mesh(geometry, material);
viz.scene?.add(cube);

viz.requestAnimationFrame((delta = 0) => {
  cube.rotation.y += delta * 0.6;
});
viz.start();

import.meta.hot?.dispose(() => {
  viz.dispose();
  geometry.dispose();
  material.dispose();
  container.replaceChildren();
});
```

运行 `pnpm dev` 并打开终端给出的地址。拖动立方体可以旋转相机，滚动可以缩放。

- [理解 Viz.js 的核心概念](concepts.md)
- [运行与文档站同一提交的开发版示例](run-examples.md)
