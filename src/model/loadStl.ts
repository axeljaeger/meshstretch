import { Box3, type BufferGeometry, Vector3 } from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

export type LoadedStl = {
	geometry: BufferGeometry;
	sourceSize: [number, number, number];
};

export function loadStlFromArrayBuffer(arrayBuffer: ArrayBuffer): LoadedStl {
	const geometry = new STLLoader().parse(arrayBuffer);

	geometry.computeBoundingBox();
	const size = (geometry.boundingBox ?? new Box3()).getSize(new Vector3());

	// The stretch shader assumes the mesh is centered at the origin.
	geometry.center();
	geometry.computeVertexNormals();

	return { geometry, sourceSize: [size.x, size.y, size.z] };
}
