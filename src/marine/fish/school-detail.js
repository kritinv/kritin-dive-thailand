import * as T from "three";

// Share the sculpt, index buffers, shader and culling sphere across three
// draws. Only the instances change as fish pass the lens. Each fish goes
// into exactly one draw and carries its own phase through every transition.
export function createSchoolDetail(scene, mesh) {
  const geometry = mesh.geometry;
  const { detail, medium } = geometry.userData;
  const capacity = mesh.count;
  function add(start, count) {
    const part = new T.BufferGeometry();
    part.setIndex(geometry.index);
    for (const [name, attribute] of Object.entries(geometry.attributes)) {
      if (!attribute.isInstancedBufferAttribute)
        part.setAttribute(name, attribute);
      else
        part.setAttribute(
          name,
          new T.InstancedBufferAttribute(
            new Float32Array(attribute.array.length),
            attribute.itemSize,
          ).setUsage(T.DynamicDrawUsage),
        );
    }
    part.setDrawRange(start, count);
    const batch = new T.InstancedMesh(part, mesh.material, capacity);
    batch.name = mesh.name;
    batch.userData.lodBatch = true;
    batch.count = 0;
    batch.visible = false;
    batch.boundingSphere = mesh.boundingSphere;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(batch);
    return batch;
  }
  mesh.geometry.setDrawRange(detail + medium, 36);
  mesh.geometry.attributes.beat.setUsage(T.DynamicDrawUsage);
  return {
    beats: geometry.attributes.beat.array.slice(),
    close: add(0, detail),
    middle: add(detail, medium),
    far: mesh,
  };
}

function dirty(buffer, count) {
  buffer.clearUpdateRanges();
  buffer.addUpdateRange(0, count * buffer.itemSize);
  buffer.needsUpdate = true;
}

export function uploadSchoolBatch(mesh) {
  mesh.visible = mesh.count > 0;
  if (!mesh.visible) return;
  dirty(mesh.instanceMatrix, mesh.count);
  dirty(mesh.geometry.attributes.beat, mesh.count);
  dirty(mesh.geometry.attributes.effort, mesh.count);
}
