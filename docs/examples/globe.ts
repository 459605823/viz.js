import type {MeshLineMaterial} from '@f80975/viz.js';
import {ComponentManager, GeoMesh, Line, THREE, Viz} from '@f80975/viz.js';
import {loadWorld, onGlobe} from './geo-data';
import {runDemo} from './run-demo';

const hubs: [number, number][] = [
  [121.47, 31.23],
  [103.82, 1.35],
  [139.69, 35.68],
  [151.21, -33.87],
  [55.27, 25.2],
  [13.41, 52.52],
];

const darkPalette = {
  background: '#091612',
  ocean: '#112b23',
  grid: '#679178',
  border: '#91bf7d',
  trail: '#d9f68b',
  hub: '#f3fa99',
};

const lightPalette = {
  background: '#f1f7ef',
  ocean: '#d5e5d3',
  grid: '#4e795e',
  border: '#416a4e',
  trail: '#28634b',
  hub: '#9a5d1f',
};

export function mount(container: HTMLElement, staticPath: string, isDark = true) {
  let palette = isDark ? darkPalette : lightPalette;
  const background = new THREE.Color(palette.background);
  const components = new ComponentManager({GeoMesh, Line});
  const viz = new Viz({
    container,
    staticPath,
    scene: {background},
    camera: {position: onGlobe(105, 24, 3.3), fov: 42},
    renderer: {devicePixelRatio: Math.min(1.5, window.devicePixelRatio)},
  }, {components});
  const ocean = new THREE.SphereGeometry(0.995, 72, 48);
  const oceanMaterial = new THREE.MeshBasicMaterial({color: palette.ocean});
  const gridGeometry = new THREE.SphereGeometry(0.998, 36, 24);
  const gridMaterial = new THREE.MeshBasicMaterial({
    color: palette.grid,
    transparent: true,
    opacity: 0.20,
    wireframe: true,
  });
  const hubGeometry = new THREE.SphereGeometry(0.022, 12, 8);
  const hubMaterial = new THREE.MeshBasicMaterial({color: palette.hub});
  const edge = new THREE.LineBasicMaterial({color: palette.border, transparent: true, opacity: 0.55});
  const trailMaterials: MeshLineMaterial[] = [];
  viz.scene?.add(new THREE.Mesh(ocean, oceanMaterial), new THREE.Mesh(gridGeometry, gridMaterial));

  const demo = runDemo(container, viz, async (signal) => {
    const {features} = await loadWorld(staticPath, signal);
    const face = new THREE.MeshBasicMaterial({color: '#427b58'});
    await Promise.all(features
      .filter(feature => feature.geometry && feature.properties?.iso_a3 !== 'ATA')
      .map(feature => components.draw('GeoMesh', {
        geojson: feature.geometry,
        bottomHeight: 1,
        depth: 0.005,
        closeTop: false,
        includeSides: false,
        faceMaterial: face,
        sideMaterial: face,
        bottomMaterial: face,
        borderMaterial: edge,
      })));

    signal.throwIfAborted();
    const from = onGlobe(...hubs[0], 1.02);
    for (const [lon, lat] of hubs.slice(1)) {
      const to = onGlobe(lon, lat, 1.02);
      const mid = from.clone().add(to).normalize().multiplyScalar(1.17 + from.distanceTo(to) * 0.45);
      const points = new THREE.QuadraticBezierCurve3(from, mid, to).getPoints(64);
      const material = {color: palette.trail, sizeAttenuation: 1};
      const trail = await components.draw('Line', {
        points,
        material: {...material, lineWidth: 0.009, opacity: 0.52},
      });
      const pulse = await components.draw('Line', {
        points,
        material: {...material, lineWidth: 0.019},
        visibleLength: 0.45,
        animation: 'dash',
        speed: -0.007,
      });
      for (const line of [trail, pulse]) {
        if (line.material) {
          line.material.color.set(palette.trail);
          trailMaterials.push(line.material);
        }
      }
    }

    for (const [lon, lat] of hubs) {
      const hub = new THREE.Mesh(hubGeometry, hubMaterial);
      hub.position.copy(onGlobe(lon, lat, 1.024));
      viz.scene?.add(hub);
    }
  }, () => {
    ocean.dispose();
    oceanMaterial.dispose();
    gridGeometry.dispose();
    gridMaterial.dispose();
    hubGeometry.dispose();
    hubMaterial.dispose();
    edge.dispose();
  });

  return {
    ...demo,
    setDarkTheme(dark: boolean) {
      palette = dark ? darkPalette : lightPalette;
      background.set(palette.background);
      oceanMaterial.color.set(palette.ocean);
      gridMaterial.color.set(palette.grid);
      edge.color.set(palette.border);
      hubMaterial.color.set(palette.hub);
      for (const material of trailMaterials)
        material.color.set(palette.trail);
    },
  };
}
