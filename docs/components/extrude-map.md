# ExtrudeMap

将 GeoJSON 多边形投影到平面并挤出。示例展示中欧和西欧部分国家的顶面与侧面。

<DemoPreview demo="extrude-map" title="ExtrudeMap" />

## 用法

`projection` 将经纬度转换为平面坐标，`depth` 设置挤出厚度。每个要绘制的区域需要 `properties.name`，并可用 `center` 或 `centroid` 提供中心。

## TypeScript 源码

运行方法和依赖文件见[运行开发版示例](../guide/run-examples.md)。

<<< ../examples/extrude-map.ts

[查看 ExtrudeMap API](../reference/generated/classes/ExtrudeMap.md)
