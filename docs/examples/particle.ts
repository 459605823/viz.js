import {ComponentManager, Particle, THREE, Viz} from '@f80975/viz.js';
import {runDemo} from './run-demo';

export function mount(container: HTMLElement, staticPath: string) {
  const components = new ComponentManager({Particle});
  const viz = new Viz({
    container,
    staticPath,
    scene: {background: new THREE.Color('#081512')},
    camera: {position: new THREE.Vector3(0, 0, 4)},
  }, {components});
  const points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>[] = [];

  return runDemo(container, viz, async () => {
    const particle = await components.draw('Particle', {sphere: {radius: 0.8, count: 100}});
    particle.object3D.traverse((object) => {
      if (object instanceof THREE.Points && object.material instanceof THREE.ShaderMaterial)
        points.push(object);
    });
    viz.requestAnimationFrame((delta = 0) => {
      particle.object3D.rotation.y += delta * 0.25;
    });
  }, () => {
    for (const cloud of points) {
      cloud.material.uniforms.pointTexture.value.dispose();
      cloud.material.dispose();
      cloud.geometry.dispose();
    }
  });
}
