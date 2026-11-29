import {ComponentManager, Marker, THREE, Viz} from '@f80975/viz.js';
import {runDemo} from './run-demo';

export function mount(container: HTMLElement, staticPath: string) {
  const components = new ComponentManager({Marker});
  const viz = new Viz({
    container,
    staticPath,
    cssRenderer: '2d',
    scene: {background: new THREE.Color('#081512')},
    camera: {position: new THREE.Vector3(2, 2, 5)},
  }, {components});

  const geometry = new THREE.IcosahedronGeometry(0.75, 1);
  const material = new THREE.MeshBasicMaterial({color: '#4a8069', wireframe: true});
  viz.scene?.add(new THREE.Mesh(geometry, material));

  return runDemo(container, viz, async () => {
    const label = document.createElement('span');
    label.textContent = '观测点';
    Object.assign(label.style, {
      background: '#bce478',
      color: '#081512',
      padding: '6px 10px',
      borderRadius: '4px',
      font: '600 14px sans-serif',
    });
    await components.draw('Marker', {
      type: '2d',
      element: label,
      position: new THREE.Vector3(0, 1.2, 0),
    });
  }, () => {
    geometry.dispose();
    material.dispose();
  });
}
