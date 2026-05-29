import React from 'react';
import * as THREE from 'three';
import type { WorkPoint } from '@/types';
import { WORK_POINT_TYPE_COLORS } from '@/utils/constants';

interface WorkPointModelProps {
  point: WorkPoint;
}

export const WorkPointModel: React.FC<WorkPointModelProps> = ({ point }) => {
  const color = WORK_POINT_TYPE_COLORS[point.type];

  return (
    <group position={[point.position.x - 40, 0.1, point.position.z - 30]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.5, 2, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.8, 1, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 1, 16]} />
        <meshStandardMaterial 
          color={color} 
          emissive={color} 
          emissiveIntensity={0.3}
          transparent
          opacity={0.8}
        />
      </mesh>

      <pointLight color={color} intensity={0.5} distance={5} position={[0, 1, 0]} />

      <mesh position={[0, 1.2, 0]}>
        <planeGeometry args={[3, 0.6]} />
        <meshBasicMaterial color="transparent" transparent opacity={0} />
      </mesh>
    </group>
  );
};
