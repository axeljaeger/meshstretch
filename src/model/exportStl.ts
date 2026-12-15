import { type BufferGeometry, Mesh } from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';

import { stretchAxisCoordinate } from '../scene/shaders/stretchShader';

type Vec3 = [number, number, number];

export type StretchParameters = {
	sourceSize: Vec3;
	targetSize: Vec3;
	fixedInsetMin: Vec3;
	fixedInsetMax: Vec3;
};

/**
 * Applies the same deformation as the vertex shader on the CPU, so the
 * exported mesh matches what is shown in the editor.
 */
export function stretchGeometry(
	source: BufferGeometry,
	{ sourceSize, targetSize, fixedInsetMin, fixedInsetMax }: StretchParameters,
): BufferGeometry {
	const geometry = source.clone();
	const position = geometry.getAttribute('position');

	for (let i = 0; i < position.count; i++) {
		for (let axis = 0; axis < 3; axis++) {
			position.setComponent(
				i,
				axis,
				stretchAxisCoordinate(
					position.getComponent(i, axis),
					sourceSize[axis],
					targetSize[axis],
					fixedInsetMin[axis],
					fixedInsetMax[axis],
				),
			);
		}
	}

	position.needsUpdate = true;
	geometry.computeVertexNormals();
	geometry.computeBoundingBox();
	return geometry;
}

export function exportStretchedStl(
	source: BufferGeometry,
	parameters: StretchParameters,
): Blob {
	const geometry = stretchGeometry(source, parameters);
	try {
		const data = new STLExporter().parse(new Mesh(geometry), { binary: true });
		return new Blob([data], { type: 'model/stl' });
	} finally {
		geometry.dispose();
	}
}
