import type { AGV, Position3D } from '@/types';
import { lerp, lerpAngle } from '@/utils/format';
import { WAREHOUSE_CONFIG } from '@/utils/constants';

const WAYPOINTS: Position3D[] = [
  { x: 10, y: 0, z: 10 },
  { x: 30, y: 0, z: 10 },
  { x: 50, y: 0, z: 10 },
  { x: 70, y: 0, z: 10 },
  { x: 70, y: 0, z: 30 },
  { x: 50, y: 0, z: 30 },
  { x: 30, y: 0, z: 30 },
  { x: 10, y: 0, z: 30 },
  { x: 10, y: 0, z: 50 },
  { x: 30, y: 0, z: 50 },
  { x: 50, y: 0, z: 50 },
  { x: 70, y: 0, z: 50 },
];

export class AGVSimulator {
  private agvs: Map<string, AGV>;
  private targets: Map<string, { target: Position3D; waypointIndex: number; path: Position3D[] }>;

  constructor(initialAGVs: AGV[]) {
    this.agvs = new Map();
    this.targets = new Map();
    
    initialAGVs.forEach(agv => {
      this.agvs.set(agv.id, { ...agv });
      if (agv.status === 'running') {
        this.setRandomTarget(agv.id);
      }
    });
  }

  private setRandomTarget(agvId: string) {
    const agv = this.agvs.get(agvId);
    if (!agv) return;

    const startIdx = Math.floor(Math.random() * WAYPOINTS.length);
    const endIdx = Math.floor(Math.random() * WAYPOINTS.length);
    
    const path = this.generatePath(WAYPOINTS[startIdx], WAYPOINTS[endIdx]);
    
    this.targets.set(agvId, {
      target: path[path.length - 1],
      waypointIndex: 0,
      path,
    });
  }

  private generatePath(start: Position3D, end: Position3D): Position3D[] {
    const path: Position3D[] = [];
    const steps = 20;
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      path.push({
        x: lerp(start.x, end.x, t),
        y: 0,
        z: lerp(start.z, end.z, t),
      });
    }
    
    return path;
  }

  update(deltaTime: number): AGV[] {
    const updatedAGVs: AGV[] = [];
    const speed = 15 * deltaTime;

    this.agvs.forEach((agv, id) => {
      let updatedAGV = { ...agv };
      
      if (agv.status === 'running') {
        const targetData = this.targets.get(id);
        
        if (targetData && targetData.path.length > 0) {
          const currentWaypoint = targetData.path[targetData.waypointIndex];
          
          const dx = currentWaypoint.x - agv.position.x;
          const dz = currentWaypoint.z - agv.position.z;
          const distance = Math.sqrt(dx * dx + dz * dz);
          
          if (distance < 0.5) {
            targetData.waypointIndex++;
            
            if (targetData.waypointIndex >= targetData.path.length) {
              this.setRandomTarget(id);
            }
          } else {
            const moveX = (dx / distance) * speed;
            const moveZ = (dz / distance) * speed;
            
            const targetRotation = Math.atan2(dx, dz);
            
            updatedAGV.position = {
              x: agv.position.x + moveX,
              y: 0,
              z: agv.position.z + moveZ,
            };
            updatedAGV.rotation = lerpAngle(agv.rotation, targetRotation, 0.1);
            updatedAGV.speed = speed;
          }
        }
        
        updatedAGV.battery = Math.max(0, agv.battery - deltaTime * 0.05);
        updatedAGV.temperature = 38 + Math.sin(Date.now() * 0.001) * 5;
      } else if (agv.status === 'charging') {
        updatedAGV.battery = Math.min(100, agv.battery + deltaTime * 0.5);
        updatedAGV.speed = 0;
      } else {
        updatedAGV.speed = 0;
      }
      
      updatedAGV.lastUpdate = Date.now();
      this.agvs.set(id, updatedAGV);
      updatedAGVs.push(updatedAGV);
    });

    return updatedAGVs;
  }

  getAllAGVs(): AGV[] {
    return Array.from(this.agvs.values());
  }

  getAGV(id: string): AGV | undefined {
    return this.agvs.get(id);
  }

  setAGVStatus(id: string, status: AGV['status']) {
    const agv = this.agvs.get(id);
    if (agv) {
      agv.status = status;
      if (status === 'running' && !this.targets.has(id)) {
        this.setRandomTarget(id);
      }
    }
  }
}
