import React, { useRef, useEffect, useMemo, memo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AGV } from '@/types';
import { STATUS_COLORS } from '@/utils/constants';

interface AGVModelProps {
  agv: AGV;
  selected: boolean;
  onClick: () => void;
}

function arePropsEqual(prevProps: AGVModelProps, nextProps: AGVModelProps): boolean {
  const prevAGV = prevProps.agv;
  const nextAGV = nextProps.agv;
  return (
    prevProps.selected === nextProps.selected &&
    prevProps.onClick === nextProps.onClick &&
    prevAGV.position.x === nextAGV.position.x &&
    prevAGV.position.z === nextAGV.position.z &&
    prevAGV.rotation === nextAGV.rotation &&
    prevAGV.status === nextAGV.status &&
    prevAGV.cargo.hasCargo === nextAGV.cargo.hasCargo
  );
}

export const AGVModel = memo(({ agv, selected, onClick }: AGVModelProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const targetRef = useRef(new THREE.Vector3(agv.position.x - 40, 0.5, agv.position.z - 30));
  const rotationRef = useRef(agv.rotation);

  useEffect(() => {
    targetRef.current.set(agv.position.x - 40, 0.5, agv.position.z - 30);
    rotationRef.current = agv.rotation;
  }, [agv.position.x, agv.position.z, agv.rotation]);

  const statusColor = useMemo(() => STATUS_COLORS[agv.status], [agv.status]);
  const isError = agv.status === 'error';
  const hasCargo = agv.cargo.hasCargo;

  useFrame((_, delta) => {
    if (groupRef.current) {
      const lerpFactor = Math.min(delta * 10, 1);
      groupRef.current.position.lerp(targetRef.current, lerpFactor);
      
      const currentRotation = groupRef.current.rotation.y;
      const targetRotation = rotationRef.current;
      let diff = targetRotation - currentRotation;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;
      groupRef.current.rotation.y += diff * lerpFactor;
    }
  });

  return (
    <group ref={groupRef} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[1.5, 0.3, 2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
      </mesh>

      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[1.2, 0.5, 1.5]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
      </mesh>

      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 16]} />
        <meshStandardMaterial 
          color={statusColor} 
          emissive={statusColor} 
          emissiveIntensity={selected ? 1 : 0.5} 
        />
      </mesh>

      {isError && (
        <mesh position={[0, 1.2, 0]}>
          <pointLight color="#F53F3F" intensity={2} distance={5} />
        </mesh>
      )}

      {selected && (
        <>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1, 1.3, 32]} />
            <meshBasicMaterial color={statusColor} transparent opacity={0.6} side={THREE.DoubleSide} />
          </mesh>
          <pointLight color={statusColor} intensity={1} distance={8} />
        </>
      )}

      {hasCargo && (
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[1, 0.6, 1.2]} />
          <meshStandardMaterial color="#0FC6C2" metalness={0.3} roughness={0.5} transparent opacity={0.9} />
        </mesh>
      )}

      <mesh position={[0.6, 0.1, 0.8]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[-0.6, 0.1, 0.8]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0.6, 0.1, -0.8]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[-0.6, 0.1, -0.8]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
      </mesh>

      <mesh position={[0, 1.5, 0]}>
        <planeGeometry args={[1.5, 0.4]} />
        <meshBasicMaterial color="transparent" transparent opacity={0} />
      </mesh>
    </group>
  );
}, arePropsEqual);

AGVModel.displayName = 'AGVModel';
