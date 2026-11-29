import {Billboard, ComponentManager, THREE, Viz} from '@f80975/viz.js';
import {runDemo} from './run-demo';

export function mount(container: HTMLElement, staticPath: string) {
  const components = new ComponentManager({Billboard});
  const viz = new Viz({
    container,
    staticPath,
    scene: {background: new THREE.Color('#081512')},
    camera: {position: new THREE.Vector3(2, 1, 5)},
  }, {components});

  return runDemo(container, viz, async () => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 0.95),
      new THREE.MeshBasicMaterial({color: '#bce478', side: THREE.DoubleSide}),
    );
    const symbol = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.23, 4),
      new THREE.MeshBasicMaterial({color: '#18362b', side: THREE.DoubleSide}),
    );
    symbol.position.z = 0.01;
    const object = new THREE.Group();
    object.add(panel, symbol);
    await components.draw('Billboard', {object, billboardConfig: {follow: true}});
  });
}
