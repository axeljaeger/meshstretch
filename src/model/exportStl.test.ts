import { BoxGeometry, Vector3 } from 'three';
import { describe, expect, it } from 'vite-plus/test';

import { exportStretchedStl, stretchGeometry } from './exportStl';

describe('stretchGeometry', () => {
	it('resizes the bounding box to the target size', () => {
		const stretched = stretchGeometry(new BoxGeometry(5, 5, 5), {
			sourceSize: [5, 5, 5],
			targetSize: [10, 5, 2],
			fixedInsetMin: [1, 0, 0],
			fixedInsetMax: [1, 0, 0],
		});

		const size = stretched.boundingBox?.getSize(new Vector3());
		expect(size?.x).toBeCloseTo(10);
		expect(size?.y).toBeCloseTo(5);
		expect(size?.z).toBeCloseTo(2);
	});

	it('does not modify the source geometry', () => {
		const source = new BoxGeometry(5, 5, 5);
		const before = Array.from(source.getAttribute('position').array);
		stretchGeometry(source, {
			sourceSize: [5, 5, 5],
			targetSize: [10, 10, 10],
			fixedInsetMin: [0, 0, 0],
			fixedInsetMax: [0, 0, 0],
		});
		expect(Array.from(source.getAttribute('position').array)).toEqual(before);
	});
});

describe('exportStretchedStl', () => {
	it('writes a binary STL with one record per triangle', async () => {
		const blob = exportStretchedStl(new BoxGeometry(1, 1, 1), {
			sourceSize: [1, 1, 1],
			targetSize: [2, 2, 2],
			fixedInsetMin: [0, 0, 0],
			fixedInsetMax: [0, 0, 0],
		});
		const view = new DataView(await blob.arrayBuffer());
		const triangles = view.getUint32(80, true);
		expect(triangles).toBe(12);
		expect(blob.size).toBe(84 + triangles * 50);
	});
});
