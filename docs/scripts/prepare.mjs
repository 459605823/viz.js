import {copyFile, mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(import.meta.url);
const draco = resolve(dirname(require.resolve('three')), '../examples/jsm/libs/draco/gltf');
const files = [
  [resolve(root, 'geojson/world.json'), 'data/world.json'],
  ...['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js'].map(
    name => [resolve(draco, name), `draco/gltf/${name}`],
  ),
];

await Promise.all(files.map(async ([source, path]) => {
  const destination = resolve(root, 'docs/public', path);
  await mkdir(dirname(destination), {recursive: true});
  await copyFile(source, destination);
}));
