# 仓储 AGV 数字孪生平台 - 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 18 应用"]
        B["Three.js 3D 渲染"]
        C["UI 组件 (Ant Design)"]
        D["图表 (ECharts)"]
        E["状态管理 (Zustand)"]
    end
    
    subgraph "IoT 服务层 (模拟)"
        F["WebSocket 服务"]
        G["AGV 调度模拟"]
        H["传感器数据模拟"]
        I["告警引擎"]
    end
    
    subgraph "数据层"
        J["Mock 数据服务"]
        K["本地存储 (LocalStorage)"]
    end
    
    A --> B
    A --> C
    A --> D
    A --> E
    E --> F
    F --> G
    F --> H
    F --> I
    G --> J
    H --> J
    I --> J
```

## 2. 技术描述

- **前端框架**：React 18 + TypeScript + Vite
- **3D 引擎**：Three.js + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- **UI 组件库**：Ant Design 5.x
- **图表库**：ECharts 5.x
- **状态管理**：Zustand
- **WebSocket**：原生 WebSocket API（模拟服务）
- **样式方案**：Tailwind CSS 3.x + CSS Modules
- **构建工具**：Vite 5.x

## 3. 路由定义

| 路由 | 页面名称 | 用途 |
|------|----------|------|
| / | 3D 监控大屏 | 仓库全景 3D 可视化，AGV 实时监控 |
| /dispatch | 调度中心 | AGV 调度管理，任务分配 |
| /alarms | 告警中心 | 告警管理和历史查询 |
| /history | 历史回放 | 轨迹回放和数据分析 |

## 4. 类型定义

```typescript
// AGV 车辆信息
interface AGV {
  id: string;
  name: string;
  status: 'idle' | 'running' | 'loading' | 'error' | 'charging';
  position: { x: number; y: number; z: number };
  rotation: number;
  battery: number;
  speed: number;
  temperature: number;
  currentTask: string | null;
  cargo: {
    hasCargo: boolean;
    cargoId: string | null;
    weight: number;
  };
  online: boolean;
  lastUpdate: number;
}

// 任务信息
interface Task {
  id: string;
  name: string;
  type: 'transport' | 'pickup' | 'delivery';
  status: 'pending' | 'assigned' | 'executing' | 'completed' | 'failed';
  agvId: string | null;
  startPoint: string;
  endPoint: string;
  priority: 'low' | 'medium' | 'high';
  progress: number;
  createdAt: number;
  startedAt: number | null;
  completedAt: number | null;
}

// 作业点位
interface WorkPoint {
  id: string;
  name: string;
  type: 'storage' | 'loading' | 'unloading' | 'charging';
  position: { x: number; y: number; z: number };
  status: 'available' | 'occupied' | 'maintenance';
}

// 货架
interface Rack {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  levels: number;
  slots: number;
  occupiedSlots: number;
  zone: string;
}

// 告警信息
interface Alarm {
  id: string;
  agvId: string;
  type: string;
  level: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  timestamp: number;
  acknowledged: boolean;
}

// 轨迹点
interface TrajectoryPoint {
  agvId: string;
  position: { x: number; y: number; z: number };
  timestamp: number;
  speed: number;
}
```

## 5. 数据模型

### 5.1 数据模型定义

```mermaid
erDiagram
    AGV ||--o{ TASK : executes
    AGV ||--o{ ALARM : has
    AGV ||--o{ TRAJECTORY : produces
    TASK ||--o{ WORK_POINT : uses
    RACK }o--|| WORK_POINT : located_at
    
    AGV {
        string id PK
        string name
        string status
        float battery
        float speed
        boolean online
    }
    
    TASK {
        string id PK
        string name
        string type
        string status
        string agvId FK
        string startPoint FK
        string endPoint FK
        int progress
    }
    
    ALARM {
        string id PK
        string agvId FK
        string level
        string message
        datetime timestamp
    }
    
    WORK_POINT {
        string id PK
        string name
        string type
        string status
    }
    
    RACK {
        string id PK
        string name
        int levels
        int slots
        string zone
    }
    
    TRAJECTORY {
        string id PK
        string agvId FK
        float x
        float y
        float z
        datetime timestamp
    }
```

## 6. 项目结构

```
src/
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # 顶部导航栏
│   │   ├── Sidebar.tsx         # 左侧侧边栏
│   │   └── StatusBar.tsx       # 底部状态栏
│   ├── scene3d/
│   │   ├── WarehouseScene.tsx  # 3D 场景主组件
│   │   ├── AGVModel.tsx        # AGV 模型组件
│   │   ├── RackModel.tsx       # 货架模型组件
│   │   ├── WorkPoint.tsx       # 作业点位组件
│   │   ├── PathLine.tsx        # 路径线组件
│   │   └── Floor.tsx           # 地面组件
│   ├── panels/
│   │   ├── AGVListPanel.tsx    # AGV 列表面板
│   │   ├── StatsPanel.tsx      # 统计数据面板
│   │   ├── AlarmPanel.tsx      # 告警面板
│   │   └── TaskPanel.tsx       # 任务面板
│   └── common/
│       ├── StatusBadge.tsx     # 状态标签组件
│       ├── DataCard.tsx        # 数据卡片组件
│       └── ProgressBar.tsx     # 进度条组件
├── store/
│   ├── useAGVStore.ts          # AGV 状态管理
│   ├── useTaskStore.ts         # 任务状态管理
│   ├── useAlarmStore.ts        # 告警状态管理
│   └── useSceneStore.ts        # 场景状态管理
├── services/
│   ├── websocket/
│   │   ├── client.ts           # WebSocket 客户端
│   │   └── mockServer.ts       # 模拟 WebSocket 服务
│   ├── api/
│   │   ├── agv.ts              # AGV 相关 API
│   │   ├── task.ts             # 任务相关 API
│   │   └── alarm.ts            # 告警相关 API
│   └── simulation/
│       ├── AGVSimulator.ts     # AGV 运动模拟
│       ├── TaskSimulator.ts    # 任务执行模拟
│       └── SensorSimulator.ts  # 传感器数据模拟
├── hooks/
│   ├── useAGV.ts               # AGV 相关 Hook
│   ├── useTask.ts              # 任务相关 Hook
│   └── useWebSocket.ts         # WebSocket Hook
├── types/
│   └── index.ts                # 类型定义
├── utils/
│   ├── color.ts                # 颜色工具函数
│   ├── format.ts               # 格式化工具
│   └── constants.ts            # 常量定义
├── pages/
│   ├── Dashboard.tsx           # 3D 监控大屏
│   ├── Dispatch.tsx            # 调度中心
│   ├── Alarms.tsx              # 告警中心
│   └── History.tsx             # 历史回放
├── App.tsx
├── main.tsx
└── index.css
```

## 7. 核心技术实现

### 7.1 3D 场景实现
- 使用 @react-three/fiber 进行声明式 Three.js 开发
- 使用 OrbitControls 实现场景交互
- 使用 InstancedMesh 优化多个货架渲染性能
- 使用 EffectComposer 实现 Bloom 后处理效果

### 7.2 实时数据更新
- WebSocket 长连接实现实时数据推送
- 模拟服务使用 setTimeout/setInterval 模拟 IoT 数据
- Zustand 状态管理确保数据一致性

### 7.3 AGV 运动动画
- 使用 lerp (线性插值) 实现平滑位置过渡
- 使用 quaternion.slerp 实现平滑旋转过渡
- 路径点队列管理实现连续运动

### 7.4 性能优化
- 3D 场景使用 InstancedMesh 和 LOD
- React 组件使用 memo 和 useMemo 优化重渲染
- 数据更新使用批量处理减少渲染次数
