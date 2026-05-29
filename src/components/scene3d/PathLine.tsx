import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import type { Position3D, PlannedPath } from '@/types';

interface PathLineProps {
  path: PlannedPath;
  active: boolean;
}

export const PathLine: React.FC<PathLineProps> = ({ path, active }) => {
  const linePoints = useMemo(() => {
    return path.points.map(p => new THREE.Vector3(p.x - 40, 0.1, p.z - 30));
  }, [path.points]);

  const color = useMemo(() => {
    if (path.congestionLevel <= 1) return '#0FC6C2';
    if (path.congestionLevel <= 2) return '#FF7D00';
    return '#F53F3F';
  }, [path.congestionLevel]);

  if (linePoints.length < 2) return null;

  return (
    <group>
      <Line
        points={linePoints}
        color={color}
        lineWidth={active ? 3 : 1.5}
        dashed={!active}
        dashSize={active ? 0 : 1}
        gapSize={active ? 0 : 0.5}
      />
      {active && linePoints.map((point, i) => {
        if (i === 0 || i === linePoints.length - 1 || i % 5 === 0) {
          return (
            <mesh key={i} position={point}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshBasicMaterial color={color} transparent opacity={0.6} />
            </mesh>
          );
        }
        return null;
      })}
      <mesh position={linePoints[linePoints.length - 1]}>
        <ringGeometry args={[0.4, 0.7, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

interface TrajectoryLineProps {
  points: Position3D[];
  color?: string;
}

export const TrajectoryLine: React.FC<TrajectoryLineProps> = ({ points, color = '#722ED1' }) => {
  const linePoints = useMemo(() => {
    return points.map(p => new THREE.Vector3(p.x - 40, 0.15, p.z - 30));
  }, [points]);

  if (linePoints.length < 2) return null;

  return (
    <Line
      points={linePoints}
      color={color}
      lineWidth={2}
      dashed
      dashSize={0.5}
      gapSize={0.3}
    />
  );
};
