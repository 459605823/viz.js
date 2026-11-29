# API 参考

## 常用接口

| 接口 | 使用场景 |
| --- | --- |
| [Viz](generated/classes/Viz.md) | 初始化渲染器、相机和场景，管理渲染循环 |
| [VizOptions](generated/interfaces/VizOptions.md) | 配置容器、相机、渲染器、场景和资源路径 |
| [Component](generated/classes/Component.md) | 实现可复用的场景对象与生命周期 |
| [ComponentManager](generated/classes/ComponentManager.md) | 注册组件类型，创建、查找和删除实例 |
| [AssetManager](generated/classes/AssetManager.md) | 加载资源，查询进度与已加载项 |
| [InteractionManager](generated/classes/InteractionManager.md) | 在场景中处理射线检测和指针交互 |

## 组件

组件页将运行效果、调用示例和对应的类文档放在一起。各组件的 Options 类型可从接口索引查阅。[查看组件演示](../components/index.md)

## 完整索引

接口签名基于当前构建的 SDK 公开入口生成。[浏览接口索引](generated/index.md)

第三方接口可查阅各自的文档。

- `THREE` · [Three.js](https://threejs.org/docs/)
- `STDLIB` · [three-stdlib](https://github.com/pmndrs/three-stdlib)
- `DREI` · [@pmndrs/vanilla](https://github.com/pmndrs/drei-vanilla)
- `postprocessing` · [Post Processing](https://pmndrs.github.io/postprocessing/public/docs/)
- `PolygonGeometry` · [three-conic-polygon-geometry](https://github.com/vasturiano/three-conic-polygon-geometry)
- `GeoJsonGeometry` · [three-geojson-geometry](https://github.com/vasturiano/three-geojson-geometry)
