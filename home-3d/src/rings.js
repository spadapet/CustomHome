import * as THREE from 'three';
import { CX, CY } from './builder.js';
import { ringed, lineOfSight } from './lighting.js';

// Red circles around the lights, drawn as one mesh. The line is equally thick on the screen however far away a light is. In the views of one floor nothing hides them.
// During a walk what stands in front does, but a circle counts as a little nearer than its light, so that the light's own shade, cabinet or ceiling doesn't cover it.
export function createRings(scene) {
  const flat = new THREE.PlaneGeometry(2, 2), geometry = new THREE.InstancedBufferGeometry(); geometry.index = flat.index; geometry.setAttribute('position', flat.attributes.position);
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { least: { value: 0.012 } },
    vertexShader: `attribute vec4 lamp; uniform float least; varying vec2 at; varying vec3 spot; varying float high;
      void main() {
        vec4 p = viewMatrix * vec4(lamp.xyz, 1.0); float unit = (projectionMatrix[3][3] == 1.0 ? 1.0 : -p.z) / projectionMatrix[1][1], r = max(lamp.w, least * unit); high = lamp.y - cameraPosition.y;
        at = position.xy * (1.0 + 0.012 * unit / r); p.xy += at * r; spot = p.xyz; gl_Position = projectionMatrix * p;
      }`,
    // The part above the light counts as being where the line to it goes through the ceiling, or the ceiling would cut it off.
    fragmentShader: `uniform mat4 projectionMatrix; varying vec2 at; varying vec3 spot; varying float high;
      void main() {
        float d = length(at), line = 1.0 - smoothstep(1.4, 2.2, abs(d - 1.0) / fwidth(d)); if (line < 0.01) discard; gl_FragColor = vec4(1.0, 0.03, 0.03, line);
        float up = dot(spot, viewMatrix[1].xyz), nearer = high > 0.5 && up > high - 0.2 ? (high - 0.2) / up : 1.0; vec3 p = projectionMatrix[3][3] == 1.0 ? spot + vec3(0.0, 0.0, 1.0) : spot * nearer * max(0.3, 1.0 - 1.0 / length(spot));
        vec4 q = projectionMatrix * vec4(p, 1.0); gl_FragDepth = q.z / q.w * 0.5 + 0.5;
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material); mesh.name = 'rings'; mesh.frustumCulled = false; mesh.renderOrder = 15; mesh.raycast = () => {}; mesh.visible = false; scene.add(mesh);
  let list = [], sight = null, key = '';
  const rings = {
    // Shows them around the lamps that `choices` has on, on these floors, or only the ones outside.
    show(on, house, choices, furniture, floors, walking, outside) {
      mesh.visible = on; if (!on) return; material.depthTest = walking || outside; key = '';
      list = ringed(house.lights, choices, furniture, floors, outside); if (!walking) sight = null; else if (sight?.plan !== house.plan) sight = lineOfSight(house.plan);
    },
    // Picks those that aren't behind a wall, just before the picture is drawn.
    draw(camera) {
      if (!mesh.visible) return; const { x, y, z } = camera.getWorldPosition(eye), now = sight ? [x, y, z].map((v) => Math.round(v * 4)).join() : 'all'; if (now === key) return; key = now;
      const seen = sight ? list.filter((l) => sight.clear(x + CX, z + CY, y, l)) : list; geometry.dispose(); geometry.setAttribute('lamp', new THREE.InstancedBufferAttribute(new Float32Array(seen.flatMap(({ at: [a, b, c], ring }) => [a - CX, c, b - CY, ring])), 4)); geometry.instanceCount = seen.length;
    },
  };
  return rings;
}
const eye = new THREE.Vector3();
