# 核心概念

## Viz 与渲染

`Viz` 把 Three.js 场景、透视相机、渲染器和输入控制绑定到一个有尺寸的 HTML 容器。你可以通过 `viz.scene` 添加普通 Three.js 对象，或把可复用的效果交给组件管理器。

用 `start()` 启动渲染，`stop()` 暂停。将动画传给 `requestAnimationFrame()`，使用回调给出的秒数计算每帧的变化。页面卸载时调用 `dispose()`，并释放应用自己创建的资源和容器中的画布。

## Component 与 ComponentManager

`Component` 用 `object3D` 持有 Three.js 对象，并提供 `create()`、`update()`、`setSize()` 和 `dispose()` 等生命周期。用 `ComponentManager` 注册组件类型，再调用 `draw()` 创建实例。默认挂到场景根节点，也可以传入父对象。

```ts
const components = new ComponentManager({Line});
const viz = new Viz({container}, {components});
const line = await components.draw('Line', {
  points: [new THREE.Vector3(-1, 0, 0), new THREE.Vector3(1, 0, 0)],
  material: {color: '#bce478', lineWidth: 0.1},
});
viz.start();

// 删除组件实例时释放其资源。
components.erase(line);
```

## 资源与交互

- `viz.assetManager` 可加载 JSON、纹理和模型。用 `loadAsset()` 加载单项，或用 `setAsset()`、`load()` 和 `getAsset()` 批量管理。配置 `staticPath` 可以给相对 URL 加上部署前缀。
- `viz.interactionManager` 负责射线检测和指针事件。组件是否可被拾取由其实现及配置决定。
- [浏览内置组件](../components/index.md)
- [查看常用 API](../reference/index.md)
