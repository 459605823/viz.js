import {ComponentManager, Scan, THREE, Viz} from '@f80975/viz.js';
import {runDemo} from './run-demo';

export function mount(container: HTMLElement, staticPath: string) {
  const components = new ComponentManager({Scan});
  const viz = new Viz({
    container,
    staticPath,
    scene: {background: new THREE.Color('#081512')},
    camera: {position: new THREE.Vector3(0, 0.6, 4.6)},
  }, {components});
  const geometry = new THREE.SphereGeometry(1.08, 36, 24);
  const material = new THREE.MeshBasicMaterial({color: '#214a3e', wireframe: true});
  viz.scene?.add(new THREE.Mesh(geometry, material));

  return runDemo(container, viz, async () => {
    const scan = await components.draw('Scan', {
      radius: 1.12,
      color: '#bce478',
      width: 0.03,
      speed: 0.004,
      angleMode: 'static',
    });
    scan.angleDeg = 26;

    return {
      label: '扫描宽度',
      min: 0.005,
      max: 0.09,
      step: 0.005,
      value: 0.03,
      change(value) {
        if (scan.material)
          scan.material.uniforms.uWidth.value = value;
      },
    };
  }, () => {
    geometry.dispose();
    material.dispose();
  });
}
