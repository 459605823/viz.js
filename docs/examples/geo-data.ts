import type {FeatureCollection, MultiPolygon, Polygon} from 'geojson';
import {THREE} from '@f80975/viz.js';

export async function loadWorld(staticPath: string, signal: AbortSignal) {
  const response = await fetch(`${staticPath.replace(/\/$/, '')}/data/world.json`, {signal});
  if (!response.ok)
    throw new Error(`GeoJSON: ${response.status}`);
  return await response.json() as FeatureCollection<Polygon | MultiPolygon>;
}

export function onGlobe(lon: number, lat: number, radius: number) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(90 - lon);
  return new THREE.Vector3(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}
