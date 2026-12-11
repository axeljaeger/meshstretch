import { Line } from '@react-three/drei';

import { AXIS_INDICES } from '../constants';
import type { Axis, PlaneId } from '../types';
import DimensionLabel from './DimensionLabel';
import {
	type AxisMeasurement,
	buildAxisMeasurements,
} from './measurementGeometry';
import PlaneHandle from './PlaneHandle';

const FIXED_SEGMENT_COLOR = '#94a3b8';
const MIN_VISIBLE_SEGMENT = 0.0001;

type CubeMeasurementsProps = {
	dimensions: Record<Axis, number>;
	editingAxis: Axis | null;
	onDimensionChange: (axis: Axis, value: number) => void;
	onEditingAxisChange: (axis: Axis | null) => void;
	onPlaneHandleDraggingChange?: (dragging: boolean) => void;
	onPlaneHandleMove: (id: PlaneId, axisValue: number) => void;
	onSelectAxis: (axis: Axis) => void;
	planePositions: Record<PlaneId, [number, number, number]>;
	selectedAxis: Axis | null;
};

type Point = [number, number, number];
type Segment = { name: string; from: Point; to: Point; color: string };

/** The fixed start, stretch and fixed end segments of a dimension line. */
function getSegments(measurement: AxisMeasurement): Segment[] {
	const index = AXIS_INDICES[measurement.axis];
	const segments: Segment[] = [
		{
			name: 'fixed-start',
			from: measurement.meshStart,
			to: measurement.stretchStart,
			color: FIXED_SEGMENT_COLOR,
		},
		{
			name: 'stretch',
			from: measurement.stretchStart,
			to: measurement.stretchEnd,
			color: measurement.color,
		},
		{
			name: 'fixed-end',
			from: measurement.stretchEnd,
			to: measurement.meshEnd,
			color: FIXED_SEGMENT_COLOR,
		},
	];
	return segments.filter(
		({ from, to }) => Math.abs(to[index] - from[index]) > MIN_VISIBLE_SEGMENT,
	);
}

export default function CubeMeasurements({
	dimensions,
	editingAxis,
	onDimensionChange,
	onEditingAxisChange,
	onPlaneHandleDraggingChange,
	onPlaneHandleMove,
	onSelectAxis,
	planePositions,
	selectedAxis,
}: CubeMeasurementsProps) {
	const measurements = buildAxisMeasurements(dimensions, planePositions);
	const selectedMeasurement = selectedAxis ? measurements[selectedAxis] : null;

	return (
		<group>
			{Object.values(measurements).map((measurement) => (
				<group key={measurement.axis}>
					{getSegments(measurement).map(({ name, from, to, color }) => (
						<Line color={color} key={name} points={[from, to]} />
					))}
					<DimensionLabel
						axis={measurement.axis}
						axisLabel={measurement.axisLabel}
						color={measurement.color}
						editing={editingAxis === measurement.axis}
						onCommit={onDimensionChange}
						onSelect={onSelectAxis}
						onStartEditing={onEditingAxisChange}
						onStopEditing={() => onEditingAxisChange(null)}
						position={measurement.labelPosition}
						selected={selectedAxis === measurement.axis}
						value={measurement.value}
					/>
				</group>
			))}

			{selectedMeasurement ? (
				<>
					<PlaneHandle
						axis={selectedMeasurement.axis}
						color={selectedMeasurement.color}
						id={selectedMeasurement.planes.negative}
						onDraggingChange={onPlaneHandleDraggingChange}
						onMove={onPlaneHandleMove}
						onSelect={() => onSelectAxis(selectedMeasurement.axis)}
						position={selectedMeasurement.planeStart}
						selected
					/>
					<PlaneHandle
						axis={selectedMeasurement.axis}
						color={selectedMeasurement.color}
						id={selectedMeasurement.planes.positive}
						onDraggingChange={onPlaneHandleDraggingChange}
						onMove={onPlaneHandleMove}
						onSelect={() => onSelectAxis(selectedMeasurement.axis)}
						position={selectedMeasurement.planeEnd}
						selected
					/>
				</>
			) : null}
		</group>
	);
}
