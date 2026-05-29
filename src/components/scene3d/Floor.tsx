import React, { useMemo } from 'react';
import * as THREE from 'three';
import { WAREHOUSE_CONFIG } from '@/utils/constants';

export const Floor: React.FC = () => {
  const gridHelper = useMemo(() => {
    return new THREE.GridHelper(
      WAREHOUSE_CONFIG.width,
      WAREHOUSE_CONFIG.width / WAREHOUSE_CONFIG.gridSize,
      0x334155,
      0x1e293b
    );
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[WAREHOUSE_CONFIG.width, WAREHOUSE_CONFIG.height]} />
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.3}
          roughness={0.8}
        />
      </mesh>

      <primitive object={gridHelper} position={[0, 0.02, 0]} />

      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[WAREHOUSE_CONFIG.width, 0.1, WAREHOUSE_CONFIG.height]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.5} />
      </mesh>

      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[WAREHOUSE_CONFIG.width + 2, 0.2, WAREHOUSE_CONFIG.height + 2]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>
    </group>
  );
};
