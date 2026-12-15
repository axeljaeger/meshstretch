import { GizmoHelper, GizmoViewcube, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { BufferGeometry, Mesh } from 'three';

import './App.css';
import ModelDropZone from './ModelDropZone';
import ModelToolbar from './ModelToolbar';
import { exportStretchedStl } from './model/exportStl';
import { loadStlFromArrayBuffer } from './model/loadStl';
import { saveFile } from './model/saveFile';
import CubeMeasurements from './scene/components/CubeMeasurements';
import { DIMENSION_LABEL_CLASS_NAME } from './scene/components/DimensionLabel';
import Planes from './scene/components/Planes';
import SceneLights from './scene/components/SceneLights';
import StretchableMesh from './scene/components/StretchableMesh';
import { CUBE_SIZE } from './scene/constants';
import { getClampedAxisFixedInsets } from './scene/stretchSpec';
import type { Axis } from './scene/types';
import { useStretchEditor } from './scene/useStretchEditor';
import Toolbar from './Toolbar';

type LoadedModel = {
	id: string;
	filename: string;
	sourceSize: [number, number, number];
	/** Imported STL geometry; the built-in sample is used when omitted. */
	geometry?: BufferGeometry;
};

function SceneCanvas({
	children,
	controlsEnabled = true,
	onPointerMissed,
}: {
	children?: ReactNode;
	controlsEnabled?: boolean;
	onPointerMissed?: (event: MouseEvent) => void;
}) {
	return (
		<Canvas
			orthographic
			camera={{ zoom: 50, position: [10, 10, 10] }}
			onPointerMissed={onPointerMissed}
		>
			<SceneLights />
			{children}
			<OrbitControls makeDefault enabled={controlsEnabled} />
			<GizmoHelper alignment="top-right" margin={[80, 80]}>
				<GizmoViewcube />
			</GizmoHelper>
		</Canvas>
	);
}

function LoadedModelEditor({ model }: { model: LoadedModel }) {
	const meshRef = useRef<Mesh>(null);
	const [selectedAxis, setSelectedAxis] = useState<Axis | null>(null);
	const [editingAxis, setEditingAxis] = useState<Axis | null>(null);
	const [isPlaneHandleDragging, setIsPlaneHandleDragging] = useState(false);

	const [sx, sy, sz] = model.sourceSize;
	const sourceDimensions = { x: sx, y: sy, z: sz };

	const {
		dimensions,
		fixedInsets,
		handleFixedInsetChange,
		handleFixedInsetReset,
		handleDimensionChange,
		handlePlaneHandleMove,
		planePositions,
		stretchSpec,
	} = useStretchEditor(sourceDimensions);

	const planeSize = Math.max(
		1,
		Math.max(dimensions.x, dimensions.y, dimensions.z) * 1.6,
	);

	const handleExport = () => {
		const geometry = meshRef.current?.geometry;
		if (!geometry) {
			return;
		}
		const blob = exportStretchedStl(geometry, {
			sourceSize: model.sourceSize,
			targetSize: [dimensions.x, dimensions.y, dimensions.z],
			fixedInsetMin: fixedInsets.min,
			fixedInsetMax: fixedInsets.max,
		});
		const baseName = model.filename.replace(/\.stl$/i, '') || 'model';
		void saveFile(blob, `${baseName}-stretched.stl`);
	};

	const handlePointerMissed = (event: MouseEvent) => {
		const target = event.target as HTMLElement | null;
		if (target?.closest(`.${DIMENSION_LABEL_CLASS_NAME}`)) {
			return;
		}
		setSelectedAxis(null);
		setEditingAxis(null);
	};

	return (
		<>
			<ModelToolbar
				filename={model.filename}
				sourceDimensions={sourceDimensions}
				targetDimensions={dimensions}
				onExport={handleExport}
			/>

			<SceneCanvas
				controlsEnabled={!isPlaneHandleDragging}
				onPointerMissed={handlePointerMissed}
			>
				<StretchableMesh
					dimensions={dimensions}
					fixedInsets={fixedInsets}
					geometry={model.geometry}
					meshRef={meshRef}
					selectedAxis={selectedAxis}
					sourceSize={model.sourceSize}
				/>
				<Planes
					planePositions={planePositions}
					planeSize={planeSize}
					selectedAxis={selectedAxis}
				/>
				<CubeMeasurements
					dimensions={dimensions}
					editingAxis={editingAxis}
					onDimensionChange={handleDimensionChange}
					onEditingAxisChange={setEditingAxis}
					onPlaneHandleDraggingChange={setIsPlaneHandleDragging}
					onPlaneHandleMove={handlePlaneHandleMove}
					onSelectAxis={setSelectedAxis}
					planePositions={planePositions}
					selectedAxis={selectedAxis}
				/>
			</SceneCanvas>

			<Toolbar
				dimensions={dimensions}
				fixedRanges={{
					x: getClampedAxisFixedInsets(stretchSpec.x),
					y: getClampedAxisFixedInsets(stretchSpec.y),
					z: getClampedAxisFixedInsets(stretchSpec.z),
				}}
				onFixedInsetChange={handleFixedInsetChange}
				onFixedInsetReset={handleFixedInsetReset}
				selectedAxis={selectedAxis}
			/>
		</>
	);
}

function stlModel(buffer: ArrayBuffer, filename: string): LoadedModel {
	return {
		id: `${filename}-${Date.now()}`,
		filename,
		...loadStlFromArrayBuffer(buffer),
	};
}

export default function App() {
	const [model, setModel] = useState<LoadedModel | null>(null);

	// Free the GPU buffers of an imported model once it is replaced.
	useEffect(() => () => model?.geometry?.dispose(), [model]);

	const loadSample = () =>
		setModel({
			id: `sample-${Date.now()}`,
			filename: 'Sample (rounded box)',
			sourceSize: [CUBE_SIZE, CUBE_SIZE, CUBE_SIZE],
		});

	const loadStlFile = async (file: File) => {
		setModel(stlModel(await file.arrayBuffer(), file.name));
	};

	const loadStlUrl = async (url: string) => {
		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(`HTTP ${response.status} when fetching STL.`);
		}
		const filename = new URL(url).pathname.split('/').pop() || 'model.stl';
		setModel(stlModel(await response.arrayBuffer(), filename));
	};

	return (
		<div className="app-shell">
			{model ? (
				<LoadedModelEditor key={model.id} model={model} />
			) : (
				<>
					<ModelToolbar
						filename={null}
						sourceDimensions={null}
						targetDimensions={null}
					/>
					<SceneCanvas />
					<ModelDropZone
						onLoadFile={loadStlFile}
						onLoadSample={loadSample}
						onLoadUrl={loadStlUrl}
					/>
				</>
			)}
		</div>
	);
}
