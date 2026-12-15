import { RoundedBox } from '@react-three/drei';
import { type Ref, useEffect, useMemo, useRef } from 'react';
import type { BufferGeometry, Mesh } from 'three';

import { AXIS_INDICES, CUBE_SIZE } from '../constants';
import {
	configureStretchShader,
	type StretchShader,
	type StretchShaderUniformValues,
	updateStretchShaderUniforms,
} from '../shaders/stretchShader';
import type { Axis } from '../types';

type StretchableMeshProps = {
	dimensions: Record<Axis, number>;
	fixedInsets: {
		min: [number, number, number];
		max: [number, number, number];
	};
	meshRef: Ref<Mesh>;
	selectedAxis: Axis | null;
	/** Imported geometry; the built-in rounded box is used when omitted. */
	geometry?: BufferGeometry;
	sourceSize: [number, number, number];
};

export default function StretchableMesh({
	dimensions,
	fixedInsets,
	meshRef,
	selectedAxis,
	geometry,
	sourceSize,
}: StretchableMeshProps) {
	const shaderRef = useRef<StretchShader | null>(null);

	const uniformValues = useMemo<StretchShaderUniformValues>(
		() => ({
			sourceSize,
			targetSize: [dimensions.x, dimensions.y, dimensions.z],
			fixedInsetMin: fixedInsets.min,
			fixedInsetMax: fixedInsets.max,
			selectedAxis: selectedAxis ? AXIS_INDICES[selectedAxis] : -1,
		}),
		[
			dimensions.x,
			dimensions.y,
			dimensions.z,
			fixedInsets.max,
			fixedInsets.min,
			selectedAxis,
			sourceSize,
		],
	);

	useEffect(() => {
		if (!shaderRef.current) {
			return;
		}

		updateStretchShaderUniforms(shaderRef.current, uniformValues);
	}, [uniformValues]);

	const material = (
		<meshStandardMaterial
			color="#d8dee9"
			metalness={0.08}
			roughness={0.55}
			onBeforeCompile={(shader) => {
				const typedShader = shader as unknown as StretchShader;
				configureStretchShader(typedShader, uniformValues);
				shaderRef.current = typedShader;
			}}
		/>
	);

	if (geometry) {
		return (
			<mesh geometry={geometry} ref={meshRef}>
				{material}
			</mesh>
		);
	}

	return (
		<RoundedBox
			args={[CUBE_SIZE, CUBE_SIZE, CUBE_SIZE]}
			radius={0.5}
			smoothness={8}
			ref={meshRef}
		>
			{material}
		</RoundedBox>
	);
}
