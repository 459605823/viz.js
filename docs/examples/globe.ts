import type {MeshLineMaterial} from '@f80975/viz.js';
import type {Position} from 'geojson';
import {ComponentManager, GeoJsonGeometry, Line, PolygonGeometry, STDLIB, THREE, Viz} from '@f80975/viz.js';
import {loadWorld, onGlobe} from './geo-data';
import {runDemo} from './run-demo';

const hubs = {
  shanghai: [121.47, 31.23],
  tokyo: [139.69, 35.68],
  seoul: [126.98, 37.57],
  taipei: [121.57, 25.04],
  hongKong: [114.17, 22.32],
  bangkok: [100.5, 13.76],
  singapore: [103.82, 1.35],
  jakarta: [106.85, -6.21],
  delhi: [77.1, 28.57],
  mumbai: [72.88, 19.08],
  dubai: [55.27, 25.2],
  sydney: [151.21, -33.87],
  perth: [115.86, -31.95],
  auckland: [174.76, -36.85],
  berlin: [13.41, 52.52],
  london: [-0.13, 51.51],
  nairobi: [36.82, -1.29],
  capeTown: [18.42, -33.92],
  vancouver: [-123.12, 49.28],
  losAngeles: [-118.24, 34.05],
  newYork: [-74.01, 40.71],
  saoPaulo: [-46.63, -23.55],
} satisfies Record<string, [number, number]>;

type Hub = keyof typeof hubs;

const routes: [Hub, Hub][] = [
  ['shanghai', 'tokyo'],
  ['shanghai', 'taipei'],
  ['shanghai', 'singapore'],
  ['shanghai', 'delhi'],
  ['shanghai', 'vancouver'],
  ['seoul', 'shanghai'],
  ['seoul', 'bangkok'],
  ['tokyo', 'hongKong'],
  ['tokyo', 'sydney'],
  ['tokyo', 'losAngeles'],
  ['taipei', 'sydney'],
  ['hongKong', 'bangkok'],
  ['hongKong', 'mumbai'],
  ['bangkok', 'jakarta'],
  ['delhi', 'bangkok'],
  ['dubai', 'hongKong'],
  ['dubai', 'mumbai'],
  ['dubai', 'singapore'],
  ['dubai', 'nairobi'],
  ['singapore', 'perth'],
  ['singapore', 'berlin'],
  ['jakarta', 'sydney'],
  ['sydney', 'auckland'],
  ['auckland', 'losAngeles'],
  ['berlin', 'dubai'],
  ['berlin', 'delhi'],
  ['london', 'berlin'],
  ['london', 'newYork'],
  ['nairobi', 'capeTown'],
  ['capeTown', 'saoPaulo'],
  ['vancouver', 'losAngeles'],
  ['losAngeles', 'newYork'],
  ['newYork', 'saoPaulo'],
];

const landBase = 0.992;
const landTop = 1.05;
const hubRadius = 1.074;
const mapResolution = 3;

const darkPalette = {
  ocean: '#103d3d',
  grid: '#60aaa0',
  land: '#367d66',
  side: '#143f39',
  border: '#9bd7a5',
  atmosphere: '#5cead1',
  trail: '#69d8b7',
  pulse: '#ddff88',
  hub: '#ffdc92',
};

const lightPalette = {
  ocean: '#a8d0c7',
  grid: '#4e968a',
  land: '#4e9678',
  side: '#285d50',
  border: '#c1edbf',
  atmosphere: '#319786',
  trail: '#257c72',
  pulse: '#96541b',
  hub: '#a55514',
};

function makeGrid() {
  const points: THREE.Vector3[] = [];
  const radius = 1.002;
  const step = 3;
  for (let lat = -75; lat <= 75; lat += 15) {
    for (let lon = -180; lon < 180; lon += step)
      points.push(onGlobe(lon, lat, radius), onGlobe(lon + step, lat, radius));
  }
  for (let lon = -180; lon < 180; lon += 15) {
    for (let lat = -90; lat < 90; lat += step)
      points.push(onGlobe(lon, lat, radius), onGlobe(lon, lat + step, radius));
  }
  return new THREE.BufferGeometry().setFromPoints(points);
}

function orientRing(ring: Position[], exterior: boolean) {
  const points = ring.slice(0, -1).map(([lon, lat]) => onGlobe(lon, lat, 1));
  const start = points[0];
  const cross = new THREE.Vector3();
  let area = 0;
  for (let index = 1; index < points.length - 1; index++) {
    const current = points[index];
    const next = points[index + 1];
    // A spherical triangle keeps its winding across the date line and near the poles.
    area += Math.atan2(start.dot(cross.crossVectors(current, next)), 1 + start.dot(current) + current.dot(next) + next.dot(start));
  }
  return (area > 0) === exterior ? [...ring].reverse() : ring;
}

function makeLand(polygons: Position[][][]) {
  const pieces = polygons.map((polygon) => {
    const rings = polygon.map((ring, index) => orientRing(ring, index === 0));
    return new PolygonGeometry(rings, landBase, landTop, false, true, true, mapResolution);
  });
  const geometry = STDLIB.mergeBufferGeometries(pieces);
  const index = geometry?.getIndex();
  if (!geometry || !index)
    throw new Error('Could not merge the globe land geometry');

  // Put every side and every cap in its own group to render the land in two draw calls.
  const indices = index.array.slice();
  const sideCount = pieces.reduce((sum, piece) => sum + piece.groups[0].count, 0);
  let source = 0;
  let side = 0;
  let cap = sideCount;
  for (const piece of pieces) {
    const [sides, top] = piece.groups;
    index.array.set(indices.subarray(source, source + sides.count), side);
    source += sides.count;
    side += sides.count;
    index.array.set(indices.subarray(source, source + top.count), cap);
    source += top.count;
    cap += top.count;
    piece.dispose();
  }
  geometry.addGroup(0, sideCount, 0);
  geometry.addGroup(sideCount, index.count - sideCount, 1);
  return geometry;
}

function makeAtmosphere(color: THREE.Color, outer: boolean) {
  return new THREE.ShaderMaterial({
    uniforms: {
      glowColor: {value: color},
      outer: {value: outer},
    },
    vertexShader: /* glsl */ `
      varying vec3 viewPosition;
      varying vec3 viewNormal;

      void main() {
        vec4 vertex = modelViewMatrix * vec4(position, 1.0);
        viewPosition = vertex.xyz;
        viewNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * vertex;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 glowColor;
      uniform bool outer;
      varying vec3 viewPosition;
      varying vec3 viewNormal;

      void main() {
        float facing = abs(dot(normalize(viewNormal), normalize(viewPosition)));
        float fresnel = 1.0 - facing;
        // Fade the back-facing shell at its outer silhouette.
        float alpha = outer
          ? 0.75 * pow(fresnel, 2.6) * smoothstep(0.0, 0.42, facing)
          : 0.64 * pow(fresnel, 4.5);
        gl_FragColor = vec4(glowColor, alpha);
        #include <colorspace_fragment>
      }
    `,
    side: outer ? THREE.BackSide : THREE.FrontSide,
    transparent: true,
    depthWrite: false,
  });
}

function routePoints(from: Hub, to: Hub) {
  const start = onGlobe(...hubs[from], 1);
  const end = onGlobe(...hubs[to], 1);
  const angle = start.angleTo(end);
  const axis = start.clone().cross(end).normalize();
  const height = THREE.MathUtils.clamp(angle * 0.24, 0.055, 0.38);
  return Array.from({length: 65}, (_, index) => {
    const t = index / 64;
    const radius = hubRadius + Math.sin(Math.PI * t) * height;
    return start.clone().applyAxisAngle(axis, angle * t).multiplyScalar(radius);
  });
}

export function mount(container: HTMLElement, staticPath: string, isDark = true) {
  let palette = isDark ? darkPalette : lightPalette;
  const components = new ComponentManager({Line});
  const viz = new Viz({
    container,
    staticPath,
    camera: {position: onGlobe(105, 24, 3.6), fov: 42},
    renderer: {alpha: true, devicePixelRatio: Math.min(1.5, window.devicePixelRatio)},
  }, {components});

  const ocean = new THREE.SphereGeometry(1, 96, 64);
  const oceanMaterial = new THREE.MeshPhongMaterial({color: palette.ocean, specular: '#244440', shininess: 22});
  const landMaterial = new THREE.MeshLambertMaterial({color: palette.land});
  const sideMaterial = new THREE.MeshLambertMaterial({color: palette.side});
  const gridGeometry = makeGrid();
  const gridMaterial = new THREE.LineBasicMaterial({
    color: palette.grid,
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
  });
  const borderMaterial = new THREE.LineBasicMaterial({
    color: palette.border,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  let landGeometry: THREE.BufferGeometry | undefined;
  let borderGeometry: GeoJsonGeometry | undefined;
  const glowColor = new THREE.Color(palette.atmosphere);
  const rimMaterial = makeAtmosphere(glowColor, false);
  const haloMaterial = makeAtmosphere(glowColor, true);
  const rim = new THREE.Mesh(ocean, rimMaterial);
  const halo = new THREE.Mesh(ocean, haloMaterial);
  rim.scale.setScalar(1.004);
  halo.scale.setScalar(1.1);

  const stations = Object.values(hubs);
  const hubGeometry = new THREE.SphereGeometry(0.012, 12, 8);
  const ringGeometry = new THREE.RingGeometry(0.021, 0.024, 32);
  const hubMaterial = new THREE.MeshBasicMaterial({color: palette.hub});
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: palette.hub,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const markers = new THREE.InstancedMesh(hubGeometry, hubMaterial, stations.length);
  const rings = new THREE.InstancedMesh(ringGeometry, ringMaterial, stations.length);
  const marker = new THREE.Object3D();
  const ringNormal = new THREE.Vector3(0, 0, 1);
  stations.forEach(([lon, lat], index) => {
    const normal = onGlobe(lon, lat, 1);
    marker.position.copy(normal).multiplyScalar(hubRadius);
    marker.quaternion.setFromUnitVectors(ringNormal, normal);
    marker.updateMatrix();
    markers.setMatrixAt(index, marker.matrix);
    rings.setMatrixAt(index, marker.matrix);
  });

  const sunlight = new THREE.DirectionalLight('#fcffdf', 1.85);
  sunlight.position.set(2, 2, 3);
  viz.scene?.add(
    new THREE.HemisphereLight('#e4ffed', '#708ea3', 1.45),
    sunlight,
    new THREE.Mesh(ocean, oceanMaterial),
    new THREE.LineSegments(gridGeometry, gridMaterial),
    halo,
    rim,
    markers,
    rings,
  );

  const trailMaterials: MeshLineMaterial[] = [];
  const pulseMaterials: MeshLineMaterial[] = [];
  const demo = runDemo(container, viz, async (signal) => {
    const {features} = await loadWorld(staticPath, signal);
    signal.throwIfAborted();
    const polygons = features
      .filter(feature => feature.geometry && feature.properties?.iso_a3 !== 'ATA')
      .flatMap(({geometry}) => geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates);
    landGeometry = makeLand(polygons);
    borderGeometry = new GeoJsonGeometry(
      {type: 'MultiLineString', coordinates: polygons.flat()},
      landTop + 0.001,
      mapResolution,
    );
    viz.scene?.add(
      new THREE.Mesh(landGeometry, [sideMaterial, landMaterial]),
      new THREE.LineSegments(borderGeometry, borderMaterial),
    );

    await Promise.all(routes.map(async ([from, to], index) => {
      const points = routePoints(from, to);
      const [trail, pulse] = await Promise.all([
        components.draw('Line', {
          points,
          material: {color: palette.trail, sizeAttenuation: 0, lineWidth: 2.2, opacity: 0.52},
        }),
        components.draw('Line', {
          points,
          material: {
            color: palette.pulse,
            sizeAttenuation: 0,
            lineWidth: 4.2,
            dashOffset: -(index * 0.618 % 2),
            opacity: 0.95,
          },
          visibleLength: 0.16 + (index % 4) * 0.035,
          animation: 'dash',
          speed: -(0.004 + (index % 5) * 0.0014),
        }),
      ]);
      if (trail.material) {
        trail.material.color.set(palette.trail);
        trailMaterials.push(trail.material);
      }
      if (pulse.material) {
        pulse.material.color.set(palette.pulse);
        pulseMaterials.push(pulse.material);
      }
    }));
  }, () => {
    markers.dispose();
    rings.dispose();
    ocean.dispose();
    gridGeometry.dispose();
    landGeometry?.dispose();
    borderGeometry?.dispose();
    hubGeometry.dispose();
    ringGeometry.dispose();
    for (const material of [oceanMaterial, landMaterial, sideMaterial, gridMaterial, borderMaterial, rimMaterial, haloMaterial, hubMaterial, ringMaterial])
      material.dispose();
  });

  return {
    ...demo,
    setDarkTheme(dark: boolean) {
      palette = dark ? darkPalette : lightPalette;
      oceanMaterial.color.set(palette.ocean);
      landMaterial.color.set(palette.land);
      sideMaterial.color.set(palette.side);
      gridMaterial.color.set(palette.grid);
      borderMaterial.color.set(palette.border);
      glowColor.set(palette.atmosphere);
      hubMaterial.color.set(palette.hub);
      ringMaterial.color.set(palette.hub);
      for (const material of trailMaterials)
        material.color.set(palette.trail);
      for (const material of pulseMaterials)
        material.color.set(palette.pulse);
    },
  };
}
