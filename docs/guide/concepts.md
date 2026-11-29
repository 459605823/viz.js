# 核心概念

Viz.js 是构建在 Three.js 之上的 3D 可视化框架。它保留 Three.js 的场景图、几何体、材质和着色器等基础能力，并把创建场景时反复需要的初始化、尺寸同步、动画循环、资源加载和对象生命周期组织成统一的开发入口。

你可以直接通过 `viz.scene` 使用 Three.js API，也可以把可复用的可视化封装为组件。Viz.js 负责应用骨架和常见基础设施，具体的 3D 内容仍由开发者使用 Three.js 或项目内置组件构建。

## Viz.js 在 Three.js 之上做了什么

直接使用 Three.js 时，应用通常需要自行创建场景、渲染器和相机，把画布挂到页面，监听容器变化并更新相机与渲染尺寸，维护逐帧更新和资源清理逻辑。Viz.js 将这些常见工作集中在 `Viz` 和各类 Manager 中。

| 开发环节 | Viz.js 提供的能力 |
| --- | --- |
| 初始化场景 | `Viz` 根据容器和配置创建 Three.js 场景、WebGL 渲染器、透视相机及相机控制，并将渲染画布添加到容器。 |
| 容器尺寸变化 | 自动观察容器尺寸，同步相机投影、WebGL 渲染器、可选的 CSS 渲染器与后期处理器，并通知 Manager 和组件更新尺寸。 |
| 动画与渲染 | `start()` 和 `stop()` 管理渲染循环。每帧提供秒为单位的 `delta` 和 `elapsedTime`，更新 Manager、相机控制，再渲染场景。开发者可通过 `requestAnimationFrame()` 加入自己的逐帧逻辑。 |
| 可复用对象 | `Component` 和 `ComponentManager` 约定组件的创建、更新、尺寸变化和销毁流程。组件内部仍然是 Three.js 的 `Object3D`。 |
| 资源加载 | `AssetManager` 统一管理 JSON、纹理、GLTF、视频、HDR 和 EXR 等资源，并支持用 `staticPath` 配置资源 URL 前缀。 |
| 交互与调试 | 内置交互管理器和射线检测入口。开发模式还可启用坐标轴、网格、性能监视器和 GUI。CSS2D、CSS3D 渲染器与后期处理也可按需启用。 |

这些能力围绕 Three.js 的对象和 API 工作。几何体、材质、灯光和自定义 Shader 仍可直接用 Three.js 创建，`viz.scene` 也可以直接添加普通 `Object3D`。当对象需要复用、逐帧更新或统一管理时，再将它封装成组件。

## 核心对象之间的关系

```text
Viz
├─ Scene、Camera、Renderer 和渲染循环
└─ Managers
   └─ ComponentManager
      └─ Component
         └─ object3D
            └─ Three.js Mesh、Geometry、Material
```

### Viz

`Viz` 是应用入口，负责创建和协调场景、相机、渲染器以及 Manager。初始化时传入 HTML 容器和可选配置，可访问 `viz.scene`、`viz.camera`、`viz.renderer` 等对象继续使用 Three.js 能力。

`viz.start()` 开始逐帧更新和渲染，`viz.stop()` 暂停循环，`viz.dispose()` 停止循环并释放 Viz 管理的 Manager、相机控制、渲染器和后期处理资源。应用自行创建的资源仍由应用负责释放。

### Manager

Manager 负责一个跨多个对象的子系统。Viz.js 内置了资源、交互、缓存和 GUI 等 Manager。Manager 安装到 `Viz` 后，可以参与每帧更新、尺寸变化处理和资源销毁。

自定义 Manager 可通过 `new Viz(options, managers)` 一起注册，也可以调用 `viz.registerManager(name, manager)` 注册。对单个可视对象的封装通常适合做成 `Component`，由 `ComponentManager` 管理。

### Component 与 ComponentManager

`Component` 是可复用可视对象的基类。它用 `object3D` 作为 Three.js 对象树的根节点，并提供以下生命周期方法。

| 方法 | 用途 |
| --- | --- |
| `create()` | 创建组件内部的几何体、材质和对象。 |
| `render()` | 创建完成后的可选初始化步骤。 |
| `update(delta, elapsedTime)` | 在渲染循环中逐帧更新。 |
| `setSize(width, height)` | 容器尺寸变化时更新组件状态。 |
| `dispose()` | 释放组件对象和相关资源。 |

`ComponentManager` 接收一个组件类映射。`draw()` 根据名称创建实例，等待 `create()` 完成后将组件添加到场景或指定父对象。它还负责逐帧调用 `update()`、响应尺寸变化，以及通过 `erase()` 移除并销毁实例。

## 用一个最小组件走完开发流程

下面的示例定义一个旋转方块，并展示从注册到渲染、销毁的流程。

```ts
import {Component, ComponentManager, THREE, Viz} from '@f80975/viz.js';

interface RotatingBoxOptions {
  color: THREE.ColorRepresentation;
}

class RotatingBox extends Component<RotatingBoxOptions> {
  readonly name = 'RotatingBox';

  create() {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({color: this.options.color});
    this.object3D.add(new THREE.Mesh(geometry, material));
  }

  update(delta: number) {
    this.object3D.rotation.y += delta * 0.6;
  }
}

const container = document.querySelector<HTMLElement>('#app')!;
const components = new ComponentManager({RotatingBox});
const viz = new Viz({
  container,
  scene: {background: new THREE.Color('#081512')},
  camera: {position: new THREE.Vector3(3, 2, 5)},
}, {components});

await components.draw('RotatingBox', {color: '#bce478'});
viz.start();

function dispose() {
  viz.dispose();
  container.replaceChildren();
}
```

这个流程由几个步骤组成。

1. **定义组件**。继承 `Component<Options>`，通过 `create()` 创建 Three.js 对象并放入 `this.object3D`。组件选项通过 `this.options` 读取。
2. **实现逐帧行为**。`ComponentManager` 注册到 `Viz` 后，Viz 的渲染循环会调用组件的 `update(delta, elapsedTime)`。`delta` 的单位是秒，因此动画速度不依赖帧率。
3. **注册组件类型**。将组件类放进 `ComponentManager` 的映射中，映射的键就是 `draw()` 使用的组件名称。
4. **创建实例并启动**。`draw()` 是异步方法，等待组件创建完成后再调用 `viz.start()`。未传入父对象时，组件默认添加到场景。
5. **结束场景**。`viz.dispose()` 会清理注册的 Manager 和组件。示例再清空容器中的画布。直接添加到场景的对象及其资源应由应用单独管理。

组件基类会清理其 `object3D` 中 Mesh 使用的几何体和材质。对于组件外部创建的资源、材质引用的纹理或多个对象共享的资源，应根据资源所有权自行释放，避免提前销毁仍在使用的资源。

## 什么时候使用内置组件

项目内置组件封装了常见的可视化对象，例如 `Line`、`Particle`、`Marker`、`ExtrudeMap`、`GeoMesh`、`Scan` 和 `Ripple`。它们通过同一个 `ComponentManager` 注册并创建，使用方式与上面的自定义组件一致。

```ts
import {ComponentManager, Line, THREE, Viz} from '@f80975/viz.js';

const components = new ComponentManager({Line});
const viz = new Viz({container}, {components});

await components.draw('Line', {
  points: [new THREE.Vector3(-1, 0, 0), new THREE.Vector3(1, 0, 0)],
  material: {color: '#bce478', lineWidth: 0.1},
});

viz.start();
```

查看[快速上手](./quick-start.md)了解直接使用 Three.js 创建场景，也可以浏览[内置组件](../components/index.md)和[常用 API](../reference/index.md)。
