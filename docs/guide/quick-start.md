# 快速上手

## 安装

```sh
pnpm add @f80975/viz.js
```

## 渲染第一个场景

```ts
import {THREE, Viz} from '@f80975/viz.js';

const container = document.querySelector<HTMLElement>('#app')!;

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
