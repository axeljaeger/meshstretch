import type { Axis } from './types';

/** Edge length of the built-in sample model. */
export const CUBE_SIZE = 5;

/** How far outside the mesh the plane handles rest when no range is fixed. */
export const PLANE_OFFSET = 0.05;

export const AXIS_INDICES: Record<Axis, 0 | 1 | 2> = { x: 0, y: 1, z: 2 };

export const AXIS_COLORS: Record<Axis, string> = {
	x: '#f97316',
	y: '#22c55e',
	z: '#3b82f6',
};
