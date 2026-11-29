# Line

在三维空间中绘制可调宽度的曲线。拖动「线宽」滑块，对比同一条曲线的不同线宽。

<DemoPreview demo="line" title="Line" />

## 用法

从 `THREE.QuadraticBezierCurve3` 采样 `points`，把颜色和线宽传给 `material`。需要流动效果时可进一步设置 `animation` 和 `visibleLength`。

## TypeScript 源码

运行方法和依赖文件见[运行开发版示例](../guide/run-examples.md)。

<<< ../examples/line.ts

[查看 Line API](../reference/generated/classes/Line.md)
