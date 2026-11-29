# GeoMesh

把经纬度多边形贴到球面上，并为其增加厚度。示例用日本的 GeoJSON 边界展示球面挤出。

<DemoPreview demo="geo-mesh" title="GeoMesh" />

## 用法

`bottomHeight` 指定底面半径，`depth` 指定厚度。用 `faceMaterial`、`sideMaterial` 和 `bottomMaterial` 分别配置各个面。

## TypeScript 源码

运行方法和依赖文件见[运行开发版示例](../guide/run-examples.md)。

<<< ../examples/geo-mesh.ts

[查看 GeoMesh API](../reference/generated/classes/GeoMesh.md)
