import {ComponentManager, Ripple, THREE, Viz} from '@f80975/viz.js';
import {runDemo} from './run-demo';

export function mount(container: HTMLElement, staticPath: string) {
  const components = new ComponentManager({Ripple});
  const viz = new Viz({
    container,
    staticPath,
    scene: {background: new THREE.Color('#081512')},
    camera: {position: new THREE.Vector3(2, 1, 3.5)},
  }, {components});
  const geometry = new THREE.SphereGeometry(1, 32, 24);
  const material = new THREE.MeshBasicMaterial({color: '#214a3e', wireframe: true});
  viz.scene?.add(new THREE.Mesh(geometry, material));

  return runDemo(container, viz, async () => {
    await components.draw('Ripple', {
      radius: 1.02,
      lonlat: [52, 14],
      color: '#bce478',
      maxRadius: 0.7,
      duration: 1800,
    });
  }, () => {
    geometry.dispose();
    material.dispose();
  });
}
