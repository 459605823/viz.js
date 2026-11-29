import {ComponentManager, ExtrudeMap, THREE, Viz} from '@f80975/viz.js';
import {loadWorld} from './geo-data';
import {runDemo} from './run-demo';

export function mount(container: HTMLElement, staticPath: string) {
  const components = new ComponentManager({ExtrudeMap});
  const viz = new Viz({
    container,
    staticPath,
    scene: {background: new THREE.Color('#081512')},
    camera: {position: new THREE.Vector3(0, -4, 6)},
  }, {components});
  const faceMaterial = new THREE.MeshBasicMaterial({color: '#81aa66'});
  const sideMaterial = new THREE.MeshBasicMaterial({color: '#284e40'});

  return runDemo(container, viz, async (signal) => {
    const {features} = await loadWorld(staticPath, signal);
    const countries = new Set(['FRA', 'DEU', 'ESP', 'ITA', 'POL', 'CHE', 'AUT', 'BEL', 'NLD', 'CZE']);
    await components.draw('ExtrudeMap', {
      geojson: {
        type: 'FeatureCollection',
        features: features.filter(feature => countries.has(feature.properties?.iso_a3)),
      },
      projection: ([lon, lat]) => [(lon - 9) * 0.14, (lat - 47) * -0.20],
      depth: 0.22,
      faceMaterial,
      sideMaterial,
    });
  }, () => {
    faceMaterial.dispose();
    sideMaterial.dispose();
  });
}
