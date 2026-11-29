import {ComponentManager, GeoMesh, THREE, Viz} from '@f80975/viz.js';
import {loadWorld, onGlobe} from './geo-data';
import {runDemo} from './run-demo';

export function mount(container: HTMLElement, staticPath: string) {
  const components = new ComponentManager({GeoMesh});
  const viz = new Viz({
    container,
    staticPath,
    scene: {background: new THREE.Color('#081512')},
    camera: {position: onGlobe(136, 36, 3.8), target: onGlobe(136, 36, 1)},
  }, {components});
  const geometry = new THREE.SphereGeometry(0.99, 48, 32);
  const material = new THREE.MeshBasicMaterial({color: '#102a24', wireframe: true});
  viz.scene?.add(new THREE.Mesh(geometry, material));

  return runDemo(container, viz, async (signal) => {
    const {features} = await loadWorld(staticPath, signal);
    const japan = features.find(feature => feature.properties?.iso_a3 === 'JPN');
    if (!japan)
      throw new Error('Missing Japan geometry');

    const faceMaterial = new THREE.MeshBasicMaterial({color: '#bce478'});
    const sideMaterial = new THREE.MeshBasicMaterial({color: '#52806b'});
    await components.draw('GeoMesh', {
      geojson: japan.geometry,
      bottomHeight: 1,
      depth: 0.055,
      faceMaterial,
      sideMaterial,
      bottomMaterial: sideMaterial,
    });
  }, () => {
    geometry.dispose();
    material.dispose();
  });
}
