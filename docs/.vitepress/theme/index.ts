import DefaultTheme from 'vitepress/theme';
import type {Theme} from 'vitepress';
import DemoPreview from './DemoPreview.vue';
import HomePage from './HomePage.vue';
import './style.css';

export default {
  extends: DefaultTheme,
  enhanceApp({app}) {
    app.component('DemoPreview', DemoPreview);
    app.component('HomePage', HomePage);
  },
} satisfies Theme;
