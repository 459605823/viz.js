# Line

在三维空间中绘制可调宽度的曲线。拖动「线宽」滑块，对比同一条曲线的不同线宽。
基于[THREE.MeshLine](https://github.com/spite/THREE.MeshLine)

<DemoPreview demo="line" title="Line" />

## 用法

从 `THREE.QuadraticBezierCurve3` 采样 `points`，把颜色和线宽传给 `material`。需要流动效果时可进一步设置 `animation` 和 `visibleLength`。

## TypeScript 源码

<<< ../examples/line.ts

[查看 Line API](../reference/generated/classes/Line.md)
