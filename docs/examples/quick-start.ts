import {THREE, Viz} from '@f80975/viz.js';
import {runDemo} from './run-demo';

export function mount(container: HTMLElement, staticPath: string) {
  const viz = new Viz({
    container,
    staticPath,
    scene: {background: new THREE.Color('#081512')},
    camera: {position: new THREE.Vector3(3, 2, 5)},
  });

  const geometry = new THREE.BoxGeometry(1.6, 1.6, 1.6);
  const material = new THREE.MeshNormalMaterial();
  const cube = new THREE.Mesh(geometry, material);

  viz.scene?.add(cube);
  viz.requestAnimationFrame((delta = 0) => {
    cube.rotation.y += delta * 0.6;
  });

  return runDemo(container, viz, async () => {}, () => {
    geometry.dispose();
    material.dispose();
  });
}
