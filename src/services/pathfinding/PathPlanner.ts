import type { Position3D, GridNode, PlannedPath } from '@/types';
import { WAREHOUSE_CONFIG } from '@/utils/constants';
import { generateId } from '@/utils/format';

interface AStarNode {
  x: number;
  z: number;
  g: number;
  h: number;
  f: number;
  parent: AStarNode | null;
}

export class PathPlanner {
  private grid: GridNode[][];
  private cols: number;
  private rows: number;
  private agvPositions: Map<string, Position3D>;
  private congestionMap: Map<string, number>;

  constructor(obstacles: Position3D[] = []) {
    this.cols = Math.floor(WAREHOUSE_CONFIG.width / WAREHOUSE_CONFIG.gridSize);
    this.rows = Math.floor(WAREHOUSE_CONFIG.height / WAREHOUSE_CONFIG.gridSize);
    this.agvPositions = new Map();
    this.congestionMap = new Map();
    this.grid = this.buildGrid(obstacles);
  }

  private buildGrid(obstacles: Position3D[]): GridNode[][] {
    const grid: GridNode[][] = [];
    const obstacleSet = new Set<string>();
    obstacles.forEach(pos => {
      const gx = Math.floor(pos.x / WAREHOUSE_CONFIG.gridSize);
      const gz = Math.floor(pos.z / WAREHOUSE_CONFIG.gridSize);
      obstacleSet.add(`${gx},${gz}`);
    });

    for (let z = 0; z < this.rows; z++) {
      grid[z] = [];
      for (let x = 0; x < this.cols; x++) {
        const isObstacle = obstacleSet.has(`${x},${z}`);
        const isRackZone = this.isRackZone(x, z);
        grid[z][x] = {
          x,
          z,
          walkable: !isObstacle && !isRackZone,
          cost: 1,
        };
      }
    }

    return grid;
  }

  private isRackZone(gx: number, gz: number): boolean {
    const rackPatterns = [
      { startX: 2, endX: 5, startZ: 2, endZ: 5 },
      { startX: 7, endX: 10, startZ: 2, endZ: 5 },
      { startX: 14, endX: 17, startZ: 2, endZ: 5 },
      { startX: 2, endX: 5, startZ: 8, endZ: 11 },
      { startX: 7, endX: 10, startZ: 8, endZ: 11 },
      { startX: 14, endX: 17, startZ: 8, endZ: 11 },
      { startX: 2, endX: 5, startZ: 15, endZ: 18 },
      { startX: 7, endX: 10, startZ: 15, endZ: 18 },
      { startX: 14, endX: 17, startZ: 15, endZ: 18 },
      { startX: 2, endX: 5, startZ: 22, endZ: 25 },
      { startX: 7, endX: 10, startZ: 22, endZ: 25 },
      { startX: 14, endX: 17, startZ: 22, endZ: 25 },
    ];
    return rackPatterns.some(
      p => gx >= p.startX && gx <= p.endX && gz >= p.startZ && gz <= p.endZ
    );
  }

  updateAGVPositions(agvs: { id: string; position: Position3D }[]) {
    this.agvPositions.clear();
    this.congestionMap.clear();
    agvs.forEach(agv => {
      this.agvPositions.set(agv.id, agv.position);
      const gx = Math.floor(agv.position.x / WAREHOUSE_CONFIG.gridSize);
      const gz = Math.floor(agv.position.z / WAREHOUSE_CONFIG.gridSize);
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          const key = `${gx + dx},${gz + dz}`;
          this.congestionMap.set(key, (this.congestionMap.get(key) || 0) + 1);
        }
      }
    });
  }

  findPath(start: Position3D, end: Position3D, agvId?: string): PlannedPath | null {
    const startNode = this.worldToGrid(start);
    const endNode = this.worldToGrid(end);

    if (!this.isWalkable(startNode.x, startNode.z) || !this.isWalkable(endNode.x, endNode.z)) {
      return null;
    }

    const openSet: AStarNode[] = [];
    const closedSet = new Set<string>();
    const startAStar: AStarNode = {
      x: startNode.x,
      z: startNode.z,
      g: 0,
      h: this.heuristic(startNode.x, startNode.z, endNode.x, endNode.z),
      f: 0,
      parent: null,
    };
    startAStar.f = startAStar.g + startAStar.h;
    openSet.push(startAStar);

    const maxIterations = this.cols * this.rows;
    let iterations = 0;

    while (openSet.length > 0 && iterations < maxIterations) {
      iterations++;
      openSet.sort((a, b) => a.f - b.f);
      const current = openSet.shift()!;

      if (current.x === endNode.x && current.z === endNode.z) {
        const pathPoints = this.reconstructPath(current);
        const distance = this.calculateDistance(pathPoints);
        const congestionLevel = this.calculateCongestion(pathPoints);
        return {
          id: generateId(),
          agvId: agvId || '',
          points: pathPoints,
          distance,
          estimatedTime: distance / 1.5,
          congestionLevel,
          createdAt: Date.now(),
        };
      }

      const key = `${current.x},${current.z}`;
      closedSet.add(key);

      const neighbors = this.getNeighbors(current.x, current.z);
      for (const neighbor of neighbors) {
        const nKey = `${neighbor.x},${neighbor.z}`;
        if (closedSet.has(nKey)) continue;

        const congestionCost = this.getCongestionCost(neighbor.x, neighbor.z, agvId);
        const tentativeG = current.g + neighbor.cost + congestionCost;

        const existingNode = openSet.find(n => n.x === neighbor.x && n.z === neighbor.z);
        if (existingNode) {
          if (tentativeG < existingNode.g) {
            existingNode.g = tentativeG;
            existingNode.f = tentativeG + existingNode.h;
            existingNode.parent = current;
          }
        } else {
          const h = this.heuristic(neighbor.x, neighbor.z, endNode.x, endNode.z);
          openSet.push({
            x: neighbor.x,
            z: neighbor.z,
            g: tentativeG,
            h,
            f: tentativeG + h,
            parent: current,
          });
        }
      }
    }

    return null;
  }

  private worldToGrid(pos: Position3D): { x: number; z: number } {
    return {
      x: Math.round(pos.x / WAREHOUSE_CONFIG.gridSize),
      z: Math.round(pos.z / WAREHOUSE_CONFIG.gridSize),
    };
  }

  private gridToWorld(gx: number, gz: number): Position3D {
    return {
      x: gx * WAREHOUSE_CONFIG.gridSize,
      y: 0,
      z: gz * WAREHOUSE_CONFIG.gridSize,
    };
  }

  private heuristic(x1: number, z1: number, x2: number, z2: number): number {
    const dx = Math.abs(x2 - x1);
    const dz = Math.abs(z2 - z1);
    return dx + dz + (Math.SQRT2 - 2) * Math.min(dx, dz);
  }

  private isWalkable(x: number, z: number): boolean {
    if (x < 0 || x >= this.cols || z < 0 || z >= this.rows) return false;
    return this.grid[z][x].walkable;
  }

  private getNeighbors(x: number, z: number): GridNode[] {
    const directions = [
      { dx: 1, dz: 0, cost: 1 },
      { dx: -1, dz: 0, cost: 1 },
      { dx: 0, dz: 1, cost: 1 },
      { dx: 0, dz: -1, cost: 1 },
      { dx: 1, dz: 1, cost: Math.SQRT2 },
      { dx: -1, dz: 1, cost: Math.SQRT2 },
      { dx: 1, dz: -1, cost: Math.SQRT2 },
      { dx: -1, dz: -1, cost: Math.SQRT2 },
    ];

    const neighbors: GridNode[] = [];
    for (const dir of directions) {
      const nx = x + dir.dx;
      const nz = z + dir.dz;
      if (this.isWalkable(nx, nz)) {
        if (Math.abs(dir.dx) + Math.abs(dir.dz) === 2) {
          if (!this.isWalkable(x + dir.dx, z) || !this.isWalkable(x, z + dir.dz)) {
            continue;
          }
        }
        neighbors.push({ x: nx, z: nz, walkable: true, cost: dir.cost });
      }
    }
    return neighbors;
  }

  private getCongestionCost(gx: number, gz: number, agvId?: string): number {
    const key = `${gx},${gz}`;
    const count = this.congestionMap.get(key) || 0;
    if (count === 0) return 0;
    let otherAGVs = count;
    if (agvId) {
      const agvPos = this.agvPositions.get(agvId);
      if (agvPos) {
        const agx = Math.floor(agvPos.x / WAREHOUSE_CONFIG.gridSize);
        const agz = Math.floor(agvPos.z / WAREHOUSE_CONFIG.gridSize);
        if (agx === gx && agz === gz) otherAGVs--;
      }
    }
    return otherAGVs * 3;
  }

  private calculateCongestion(path: Position3D[]): number {
    if (path.length === 0) return 0;
    let totalCongestion = 0;
    path.forEach(p => {
      const gx = Math.floor(p.x / WAREHOUSE_CONFIG.gridSize);
      const gz = Math.floor(p.z / WAREHOUSE_CONFIG.gridSize);
      totalCongestion += this.congestionMap.get(`${gx},${gz}`) || 0;
    });
    return Math.round((totalCongestion / path.length) * 100) / 100;
  }

  private reconstructPath(endNode: AStarNode): Position3D[] {
    const gridPath: { x: number; z: number }[] = [];
    let current: AStarNode | null = endNode;
    while (current) {
      gridPath.unshift({ x: current.x, z: current.z });
      current = current.parent;
    }
    return this.smoothPath(gridPath);
  }

  private smoothPath(gridPath: { x: number; z: number }[]): Position3D[] {
    if (gridPath.length <= 2) {
      return gridPath.map(p => this.gridToWorld(p.x, p.z));
    }

    const smoothed: { x: number; z: number }[] = [gridPath[0]];
    let current = 0;

    while (current < gridPath.length - 1) {
      let farthest = current + 1;
      for (let i = current + 2; i < gridPath.length; i++) {
        if (this.hasLineOfSight(gridPath[current], gridPath[i])) {
          farthest = i;
        }
      }
      smoothed.push(gridPath[farthest]);
      current = farthest;
    }

    return smoothed.map(p => this.gridToWorld(p.x, p.z));
  }

  private hasLineOfSight(a: { x: number; z: number }, b: { x: number; z: number }): boolean {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const steps = Math.max(Math.abs(dx), Math.abs(dz));
    if (steps === 0) return true;

    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x = Math.round(a.x + dx * t);
      const z = Math.round(a.z + dz * t);
      if (!this.isWalkable(x, z)) return false;
    }
    return true;
  }

  private calculateDistance(path: Position3D[]): number {
    let distance = 0;
    for (let i = 1; i < path.length; i++) {
      const dx = path[i].x - path[i - 1].x;
      const dz = path[i].z - path[i - 1].z;
      distance += Math.sqrt(dx * dx + dz * dz);
    }
    return Math.round(distance * 100) / 100;
  }

  getCongestionGrid(): { x: number; z: number; level: number }[] {
    const result: { x: number; z: number; level: number }[] = [];
    this.congestionMap.forEach((count, key) => {
      const [x, z] = key.split(',').map(Number);
      result.push({ x, z, level: count });
    });
    return result;
  }
}

export const pathPlanner = new PathPlanner();
