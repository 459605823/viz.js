import {ComponentManager, Line, THREE, Viz} from '@f80975/viz.js';
import {runDemo} from './run-demo';

export function mount(container: HTMLElement, staticPath: string) {
  const components = new ComponentManager({Line});
  const viz = new Viz({
    container,
    staticPath,
    scene: {background: new THREE.Color('#081512')},
    camera: {position: new THREE.Vector3(0, 2, 6), target: new THREE.Vector3(0, 1, 0)},
  }, {components});

  return runDemo(container, viz, async () => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2, 0, 0),
      new THREE.Vector3(0, 3.5, 0),
      new THREE.Vector3(2, 0, 0),
    );
    const line = await components.draw('Line', {
      points: curve.getPoints(80),
      material: {color: '#bce478', lineWidth: 0.12, sizeAttenuation: 1},
    });

    return {
      label: '线宽',
      min: 0.02,
      max: 0.36,
      step: 0.01,
      value: 0.12,
      change(value) {
        if (line.material)
          line.material.lineWidth = value;
      },
    };
  });
}
