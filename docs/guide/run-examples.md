# 运行开发版示例

站点预览和 API 参考来自同一次构建。使用构建对应的完整提交 SHA 复现该版本。

<a v-if="$frontmatter.sourceCommitUrl" :href="$frontmatter.sourceCommitUrl">在 GitHub 查看构建提交</a>

## 构建与安装

在 SDK 仓库运行下面的命令。将 `<commit>` 替换为构建提交 SHA。

```sh
git clone https://github.com/459605823/viz.js.git
cd viz.js
git checkout <commit>
pnpm install --frozen-lockfile
pnpm build
pnpm pack
```

进入你的 Vite 项目，用 `pnpm pack` 输出的实际文件路径安装 SDK。

```sh
pnpm add /path/to/f80975-viz.js-0.3.22.tgz three@0.164.1 gsap@3.12.5 postprocessing@6.36.3
```

## 复制组件示例

把组件页的 TypeScript 示例和下面的 `run-demo.ts` 放在同一目录。地理示例还要复制 `geo-data.ts`，并将 SDK 仓库中的 `geojson/world.json` 放入你的 Vite 项目 `public/data/`。把下例中的 `./line` 改成对应的示例文件名。

```ts
import {mount} from './line';

const container = document.querySelector<HTMLElement>('#app')!;
container.style.height = '420px';
container.style.position = 'relative';
const demo = mount(container, import.meta.env.BASE_URL);
demo.ready.catch(console.error);
import.meta.hot?.dispose(demo.dispose);
```

### run-demo.ts

<<< ../examples/run-demo.ts

### geo-data.ts

<<< ../examples/geo-data.ts

## 在 SDK 仓库预览整站

```sh
pnpm install --frozen-lockfile
pnpm docs:dev
```

使用终端显示的 `/viz.js/` 地址。修改 SDK 源码后重启命令，重新构建 SDK 和 API 参考。
