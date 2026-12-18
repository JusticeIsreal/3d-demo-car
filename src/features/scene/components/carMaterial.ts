// Turns the fleet's scanned car models into something that reads as a real car.
//
// Every GLB in public/models is a single photo-scanned mesh with one baked colour texture, no normals and a
// rough-metal default material (roughness 1, metalness 1), which is why they looked flat and toy-like. There are no
// separate paint, glass or tyre parts to give their own materials, so this does it per pixel instead:
//   - smooth normals with sharp creases kept (toCreasedNormals), instead of the flat facets three.js falls back to;
//   - a clearcoated car-paint MeshPhysicalMaterial over the baked texture;
//   - masks guessed from the texture colour and the position on the car: tinted or dark pixels in the cabin band
//     become dark reflective glass, dark pixels low down become matte rubber, saturated red becomes glowing
//     tail lights and very bright pixels at the nose and tail become glowing headlights.
// Results are cached per source geometry/material, so swapping cars doesn't rebuild anything.
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const geometries = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>()
const materials = new WeakMap<THREE.Material, THREE.MeshPhysicalMaterial>()

export function carGeometry(source: THREE.BufferGeometry) {
  let g = geometries.get(source)
  if (!g) {
    g = toCreasedNormals(source, Math.PI / 3.2)
    g.computeBoundingBox()
    geometries.set(source, g)
  }
  return g
}

export function carPaint(source: THREE.Material, geometry: THREE.BufferGeometry) {
  let m = materials.get(source)
  if (m) return m
  const src = source as THREE.MeshStandardMaterial
  const box = geometry.boundingBox ?? new THREE.Box3().setFromBufferAttribute(geometry.attributes.position as THREE.BufferAttribute)
  const size = box.getSize(new THREE.Vector3())
  m = new THREE.MeshPhysicalMaterial({
    map: src.map,
    color: src.color,
    metalness: 0.32,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.7,
    specularIntensity: 0.7,
  })
  const uniforms = {
    uMin: { value: box.min.clone() },
    uSize: { value: size },
    uLenX: { value: size.x >= size.z ? 1 : 0 },
  }
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uMin;\nuniform vec3 uSize;\nvarying vec3 vCar;\nvarying vec3 vCarN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCar = (position - uMin) / uSize;\nvCarN = normalize(objectNormal);')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uLenX;\nvarying vec3 vCar;\nvarying vec3 vCarN;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec3 sc = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(0.4545)); // back to sRGB-ish for colour tests
        float lum = dot(sc, vec3(0.2126, 0.7152, 0.0722));
        float h = vCar.y;
        float along = abs(mix(vCar.z, vCar.x, uLenX) - 0.5) * 2.0; // 0 mid-car, 1 at the bumpers
        float tint = (sc.g + sc.b) * 0.5 - sc.r;
        // Glass: the greenhouse band between the beltline and the roof, on surfaces that face sideways or slope
        // (side windows, windscreens), not the flat roof. Pale scan pixels there are windows seen through.
        float roof = smoothstep(0.8, 0.92, abs(vCarN.y));
        float cabin = smoothstep(0.55, 0.62, h) * (1.0 - smoothstep(0.9, 0.97, h)) * (1.0 - roof) * (1.0 - smoothstep(0.9, 0.98, along));
        float glass = cabin * (1.0 - 0.6 * smoothstep(0.85, 0.97, lum) * (1.0 - smoothstep(0.0, 0.03, abs(tint))));
        float tyre = (1.0 - smoothstep(0.26, 0.34, h)) * (1.0 - smoothstep(0.12, 0.22, lum));
        float tail = smoothstep(0.16, 0.32, sc.r - max(sc.g, sc.b)) * smoothstep(0.25, 0.35, h);
        float head = smoothstep(0.8, 0.93, lum) * smoothstep(0.86, 0.97, along) * smoothstep(0.28, 0.36, h) * (1.0 - smoothstep(0.6, 0.68, h));
        vec3 baseLit = diffuseColor.rgb;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.18 + vec3(0.002, 0.006, 0.012), glass);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.6, tyre);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 0.04, glass), 0.9, tyre);',
      )
      .replace(
        '#include <metalnessmap_fragment>',
        '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.0, max(glass, tyre));',
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += baseLit * (tail * vec3(2.6, 0.5, 0.5) + head * 1.4);',
      )
      .replace(
        '#include <lights_physical_fragment>',
        '#include <lights_physical_fragment>\nmaterial.clearcoat *= 1.0 - tyre;',
      )
  }
  m.customProgramCacheKey = () => 'oga-car-paint-1'
  materials.set(source, m)
  return m
}

// Clone a loaded scene and give every mesh the smooth geometry and car paint above.
export function dressCar(scene: THREE.Object3D) {
  const model = scene.clone(true)
  model.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    const geometry = carGeometry(mesh.geometry)
    mesh.geometry = geometry
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => carPaint(m, geometry)) : carPaint(mesh.material, geometry)
    mesh.castShadow = true
  })
  return model
}
