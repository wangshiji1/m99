import React, { useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Floor } from './Floor';
import { RackModel } from './RackModel';
import { AGVModel } from './AGVModel';
import { WorkPointModel } from './WorkPointModel';
import { PathLine } from './PathLine';
import { useAGVStore } from '@/store/useAGVStore';
import { useSceneStore } from '@/store/useSceneStore';
import { usePathStore } from '@/store/usePathStore';

interface WarehouseSceneProps {
  onAGVClick?: (id: string) => void;
}

export const WarehouseScene: React.FC<WarehouseSceneProps> = ({ onAGVClick }) => {
  const agvList = useAGVStore(state => state.agvList);
  const selectedAGV = useAGVStore(state => state.selectedAGV);
  const selectAGV = useAGVStore(state => state.selectAGV);
  const racks = useSceneStore(state => state.racks);
  const workPoints = useSceneStore(state => state.workPoints);
  const plannedPaths = usePathStore(state => state.plannedPaths);
  const activePathId = usePathStore(state => state.activePathId);

  const handleCanvasClick = useCallback(() => {
    selectAGV(null);
  }, [selectAGV]);

  const handleAGVClick = useCallback((id: string) => {
    selectAGV(id);
    onAGVClick?.(id);
  }, [selectAGV, onAGVClick]);

  return (
    <Canvas
      shadows
      camera={{ position: [50, 50, 50], fov: 50 }}
      onClick={handleCanvasClick}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      dpr={[1, 2]}
    >
      <color attach="background" args={['#0b1222']} />
      <fog attach="fog" args={['#0b1222', 80, 150]} />

      <ambientLight intensity={0.4} />
      <directionalLight
        position={[40, 60, 40]}
        intensity={1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={150}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
      />
      <pointLight position={[0, 30, 0]} intensity={0.5} color="#165DFF" />
      <pointLight position={[40, 20, 40]} intensity={0.3} color="#0FC6C2" />

      <Floor />

      {racks.map(rack => (
        <RackModel key={rack.id} rack={rack} />
      ))}

      {workPoints.map(point => (
        <WorkPointModel key={point.id} point={point} />
      ))}

      {plannedPaths.map(path => (
        <PathLine key={path.id} path={path} active={activePathId === path.id} />
      ))}

      {agvList.map(agv => (
        <AGVModel
          key={agv.id}
          agv={agv}
          selected={selectedAGV === agv.id}
          onClick={() => handleAGVClick(agv.id)}
        />
      ))}

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={20}
        maxDistance={120}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
};
