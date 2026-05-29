import React from 'react';
import * as THREE from 'three';
import type { Rack } from '@/types';
import { RACK_CONFIG } from '@/utils/constants';

interface RackModelProps {
  rack: Rack;
}

const ZONE_COLORS: Record<string, string> = {
  A: '#165DFF',
  B: '#0FC6C2',
  C: '#FF7D00',
  D: '#722ED1',
};

export const RackModel: React.FC<RackModelProps> = ({ rack }) => {
  const zoneColor = ZONE_COLORS[rack.zone] || '#165DFF';
  const occupancyRate = rack.occupiedSlots / (rack.levels * rack.slots);

  const boxPositions: [number, number, number][] = [];
  for (let level = 0; level < rack.levels; level++) {
    for (let slot = 0; slot < rack.slots; slot++) {
      const idx = level * rack.slots + slot;
      if (idx < rack.occupiedSlots) {
        boxPositions.push([
          (slot - rack.slots / 2 + 0.5) * 0.8,
          level * 1.5 + 0.5,
          0
        ]);
      }
    }
  }

  return (
    <group position={[rack.position.x - 40, 0, rack.position.z - 30]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[RACK_CONFIG.width, RACK_CONFIG.height, RACK_CONFIG.depth]} />
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>

      {Array.from({ length: rack.levels + 1 }).map((_, i) => (
        <mesh key={`shelf-${i}`} position={[0, i * 1.5 - 0.1, 0]} castShadow>
          <boxGeometry args={[RACK_CONFIG.width - 0.1, 0.1, RACK_CONFIG.depth - 0.1]} />
          <meshStandardMaterial color={zoneColor} metalness={0.5} roughness={0.3} />
        </mesh>
      ))}

      {Array.from({ length: rack.slots + 1 }).map((_, i) => (
        <mesh key={`beam-h-${i}`} position={[(i - rack.slots / 2) * (RACK_CONFIG.width / rack.slots), RACK_CONFIG.height / 2, 0]} castShadow>
          <boxGeometry args={[0.08, RACK_CONFIG.height, 0.08]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {boxPositions.map((pos, i) => (
        <mesh key={`box-${i}`} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.6, 0.8, RACK_CONFIG.depth * 0.8]} />
          <meshStandardMaterial color="#0FC6C2" metalness={0.3} roughness={0.5} transparent opacity={0.9} />
        </mesh>
      ))}

      <mesh position={[0, RACK_CONFIG.height + 0.5, 0]}>
        <planeGeometry args={[2, 0.5]} />
        <meshBasicMaterial color="#1e293b" side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[RACK_CONFIG.width + 0.2, 0.1, RACK_CONFIG.depth + 0.2]} />
        <meshStandardMaterial color={zoneColor} emissive={zoneColor} emissiveIntensity={occupancyRate * 0.3} />
      </mesh>
    </group>
  );
};
