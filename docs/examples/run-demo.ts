import type {Viz} from '@f80975/viz.js';

export interface DemoControl {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  change: (value: number) => void;
}

export interface Demo {
  ready: Promise<DemoControl | undefined>;
  dispose: () => void;
  setDarkTheme?: (isDark: boolean) => void;
}

export function runDemo(
  container: HTMLElement,
  viz: Pick<Viz, 'start' | 'stop' | 'dispose' | 'renderer'>,
  setup: (signal: AbortSignal) => Promise<DemoControl | undefined | void>,
  release?: () => void,
): Demo {
  const controller = new AbortController();
  const renderer = viz.renderer;
  const ready = Promise.resolve().then(async () => {
    controller.signal.throwIfAborted();
    const control = await setup(controller.signal);
    controller.signal.throwIfAborted();
    viz.start();
    return control || undefined;
  });

  function dispose() {
    if (controller.signal.aborted)
      return;
    controller.abort();
    viz.stop();
    container.replaceChildren();
    // Let an in-flight draw finish before disposing its manager.
    const cleanup = () => {
      try {
        viz.dispose();
        release?.();
      } finally {
        renderer?.forceContextLoss();
      }
    };
    void ready.then(cleanup, cleanup);
  }

  return {ready, dispose};
}
