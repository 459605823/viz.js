import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {env} from 'node:process';
import type {DefaultTheme} from 'vitepress';
import {defineConfig} from 'vitepress';

const repo = 'https://github.com/459605823/viz.js';
const npmPackage = 'https://www.npmjs.com/package/@f80975/viz.js';

async function getPublishedVersion() {
  try {
    const response = await fetch('https://registry.npmjs.org/@f80975%2fviz.js/latest', {
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const {version} = await response.json() as {version?: string};
      return version;
    }
  } catch {
    // Keep the npm link available when building offline.
  }
}

const publishedVersion = await getPublishedVersion();
let revision = env.GITHUB_SHA;
if (!revision) {
  try {
    revision = execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
  } catch {
    revision = '';
  }
}

const generated = JSON.parse(readFileSync(
  new URL('../reference/generated/typedoc-sidebar.json', import.meta.url),
  'utf8',
)) as DefaultTheme.SidebarItem[];

const demos = [
  ['Line', 'line'],
  ['Particle', 'particle'],
  ['Marker', 'marker'],
  ['ExtrudeMap', 'extrude-map'],
  ['Billboard', 'billboard'],
  ['GeoMesh', 'geo-mesh'],
  ['Scan', 'scan'],
  ['Ripple', 'ripple'],
].map(([text, id]) => ({text, link: `/components/${id}`}));

export default defineConfig({
  lang: 'zh-CN',
  title: 'Viz.js',
  description: '基于 Three.js 的 3D 可视化 SDK',
  base: '/viz.js/',
  lastUpdated: false,
  transformPageData(pageData) {
    if (revision && pageData.relativePath === 'guide/run-examples.md')
      pageData.frontmatter.sourceCommitUrl = `${repo}/commit/${revision}`;
  },
  head: [
    ['meta', {name: 'theme-color', content: '#091612'}],
  ],
  vite: {
    resolve: {dedupe: ['three', 'vue']},
  },
  themeConfig: {
    search: {provider: 'local', options: {locales: {
      root: {translations: {
        button: {buttonText: '搜索文档', buttonAriaLabel: '搜索文档'},
        modal: {noResultsText: '没有找到结果', resetButtonTitle: '清除搜索', footer: {
          selectText: '打开',
          navigateText: '切换',
          closeText: '关闭',
        }},
      }},
    }}},
    nav: [
      {text: '指南', link: '/guide/quick-start', activeMatch: '^/guide/'},
      {text: '组件演示', link: '/components/', activeMatch: '^/components/'},
      {text: 'API', link: '/reference/', activeMatch: '^/reference/'},
      {text: publishedVersion ? `v${publishedVersion}` : 'npm', link: npmPackage},
    ],
    sidebar: {
      '/guide/': [
        {text: '指南', items: [
          {text: '快速上手', link: '/guide/quick-start'},
          {text: '核心概念', link: '/guide/concepts'},
          {text: '运行开发版示例', link: '/guide/run-examples'},
        ]},
      ],
      '/components/': [
        {text: '组件演示', items: [{text: '组件总览', link: '/components/'}, ...demos]},
      ],
      '/reference/': [
        {text: 'API', items: [
          {text: '常用接口', link: '/reference/'},
          {text: '接口索引', link: '/reference/generated/'},
        ]},
        ...generated,
      ],
    },
    socialLinks: [{icon: 'github', link: repo}],
    outline: {label: '本页目录', level: [2, 3]},
    docFooter: {prev: '上一页', next: '下一页'},
    sidebarMenuLabel: '目录',
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换至浅色',
    darkModeSwitchTitle: '切换至深色',
  },
});
