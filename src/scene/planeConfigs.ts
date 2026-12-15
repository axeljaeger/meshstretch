import { AXIS_COLORS } from './constants';
import type { Axis, PlaneId } from './types';

export type PlaneConfig = {
	id: PlaneId;
	axis: Axis;
	color: string;
	rotation: [number, number, number];
};

const xRotation: [number, number, number] = [0, Math.PI / 2, 0];
const yRotation: [number, number, number] = [Math.PI / 2, 0, 0];
const zRotation: [number, number, number] = [0, 0, 0];

export const planeConfigs: PlaneConfig[] = [
	{ id: 'nx', axis: 'x', color: AXIS_COLORS.x, rotation: xRotation },
	{ id: 'px', axis: 'x', color: AXIS_COLORS.x, rotation: xRotation },
	{ id: 'ny', axis: 'y', color: AXIS_COLORS.y, rotation: yRotation },
	{ id: 'py', axis: 'y', color: AXIS_COLORS.y, rotation: yRotation },
	{ id: 'nz', axis: 'z', color: AXIS_COLORS.z, rotation: zRotation },
	{ id: 'pz', axis: 'z', color: AXIS_COLORS.z, rotation: zRotation },
];
