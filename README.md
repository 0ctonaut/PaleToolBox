# PaleToolBox

A high-performance desktop application framework with Electron UI, BabylonJS 3D rendering, and multi-language backend support.

## Architecture

### Layer Structure

```
┌─────────────────────────────────────────────────────────────────────────┐
│  UI Layer (Renderer)                                                     │
│  React 19 + Zustand + DockView                                         │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────────┐
│  Visualization Layer (Renderer)                                          │
│  Babylon.js 9 / WebGL / WebGPU                                          │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────────┐
│  Scheduling Layer (Main Process)                                         │
│  Task System / IPC / Process Management                                  │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
        ┌──────────────────────┴──────────────────────┐
        ▼                                              ▼
┌─────────────────────────┐              ┌─────────────────────────┐
│  Compute Layer (Native) │              │  Compute Layer (Native) │
│  C++ (Geometry/LOD)     │              │  Python + PyTorch (AI)  │
└─────────────────────────┘              └─────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Resource Layer (Shared)                                                 │
│  Asset DB / Filesystem / Metadata                                        │
└─────────────────────────────────────────────────────────────────────────┘
```

### Key Principles

- **UI 与计算完全解耦** - UI 不直接依赖计算结果
- **一切重活走"任务系统"** - 所有计算通过 Task System
- **可视化只是"观察与调参窗口"** - Viewport 仅负责显示

---

## Module System

### 1️⃣ Editor Shell（编辑器外壳）

类似 Unity Editor 主窗口

| 职责 | 技术 |
|------|------|
| 多窗口 / Docking 布局 | React + DockView |
| 面板生命周期管理 | React Lifecycle |
| 菜单 / 命令系统 | Command Pattern |

### 2️⃣ Panel System（面板系统）

类似 Unity 的 Hierarchy / Inspector / Project

| 面板 | 职责 |
|------|------|
| **Hierarchy** | Scene graph 对象树，选择对象 |
| **Inspector** | 动态表单，参数修改触发任务 |
| **Asset Browser** | 文件系统 + 元数据，拖拽导入 |
| **Console** | 任务日志 / 错误输出 |

### 3️⃣ Viewport（核心可视化）

类似 Unity Scene View

| 职责 | 技术 |
|------|------|
| Babylon.js 渲染 | WebGL/WebGPU |
| 相机控制 | ArcRotateCamera |
| Gizmo | 移动/旋转/缩放 |
| Debug View | wireframe / normals |

### 4️⃣ Tool System（工具插件系统）🔥核心

```typescript
registerTool({
  name: "lod-generator",
  panel: LODPanel,
  run: async (input) => invoke("task:lod", input)
})
```

- **插件注册** - 所有功能都是插件
- **生命周期** - 加载/启用/禁用
- **命令系统** - Command Pattern

### 5️⃣ Task System（任务系统）🔥必须做

```
UI → 创建任务 → 队列 → 执行 → 进度 → 结果
```

| 能力 | 说明 |
|------|------|
| 队列 | 并发控制 |
| 进度 | progress 回调 |
| 取消 | cancel token |
| 重试 | retry logic |

### 6️⃣ Orchestrator（调度层 / Main Process）

| 职责 |
|------|
| IPC 入口 |
| 调用 C++ / Python |
| 管理子进程 |
| 路由任务 |

### 7️⃣ Native Compute（计算层）

| C++ | Python + PyTorch |
|-----|------------------|
| Mesh Simplification (LOD) | AI 推理 |
| 几何分析 | 自动标签 / 分析 |
| 格式转换 | - |

### 8️⃣ Asset Pipeline（资源管线）

```
Import → Validate → Process → Cache → Export
```

| 能力 |
|------|
| 批处理 |
| LOD 自动生成 |
| 资源校验（面数 / 命名） |
| 多平台参数 |

### 9️⃣ Data Layer（数据层）

| 存储 | 用途 |
|------|------|
| Zustand | 前端状态 |
| JSON/SQLite | Asset metadata |
| 缓存 | processed mesh |

---

## Module Relationship

```
[ UI Panel ]
      ↓
[ Tool API ]
      ↓
[ Task System ]
      ↓
[ Orchestrator (Node) ]
      ↓
   [C++ / PyTorch]
      ↓
[ 结果（mesh / json）]
      ↓
[ Viewport 更新（Babylon.js）]
```

---

## Project Structure

```
PaleToolBox/
├── src/
│   ├── electron/                    # Electron main process
│   │   ├── main.ts                 # Entry point, window management
│   │   ├── preload.ts              # Preload scripts, API exposure
│   │   ├── orchestrator/           # Task routing & IPC
│   │   │   ├── index.ts
│   │   │   ├── taskQueue.ts
│   │   │   └── ipcHandlers.ts
│   │   └── native/                  # Native compute integration
│   │       ├── python/             # Python subprocess
│   │       │   └── index.ts
│   │       └── cpp/                # C++ subprocess (future)
│   │
│   └── renderer/                   # Frontend (renderer process)
│       ├── index.html
│       ├── main.tsx                # React entry point
│       ├── App.tsx                 # Editor Shell
│       ├── components/
│       │   ├── panels/             # Panel System
│       │   │   ├── InfoPanel.tsx   # Curve fitting results
│       │   │   ├── Hierarchy.tsx   # (future)
│       │   │   ├── Inspector.tsx   # (future)
│       │   │   ├── AssetBrowser.tsx # (future)
│       │   │   └── Console.tsx     # (future)
│       │   ├── viewport/           # Viewport
│       │   │   └── Viewport.tsx    # Babylon.js canvas
│       │   └── toolbar/            # Toolbar
│       │       └── Toolbar.tsx     # Mode & tool controls
│       ├── store/                  # Zustand stores
│       │   ├── sceneStore.ts       # Scene state (points, curves)
│       │   ├── taskStore.ts        # Task queue state
│       │   └── uiStore.ts          # UI state
│       └── tools/                  # Tool System (future)
│           ├── registry.ts
│           └── ToolA/
│
├── backend/
│   ├── cpp/                       # C++ native modules (future)
│   │   ├── CMakeLists.txt
│   │   └── src/
│   │       └── lod.cpp
│   └── python/                    # Python backend
│       ├── server.py
│       └── environment.yml
│
├── assets/                        # Static assets
│
├── dist/                          # Compiled output
│
├── package.json
├── tsconfig.json
├── tsconfig.electron.json
├── vite.config.ts
└── README.md
```

---

## Environment Setup

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [pnpm](https://pnpm.io/) 8+
- [Miniconda](https://docs.conda.io/en/latest/miniconda.html) or [Anaconda](https://www.anaconda.com/)
- [Git](https://git-scm.com/)

### 1. Install pnpm

```bash
npm install -g pnpm
```

### 2. Setup Node Dependencies

```bash
cd PaleToolBox
pnpm install
```

### 3. Setup Conda Environment

```bash
cd backend/python
conda env create -f environment.yml
# Or
conda create -n paletoolbox python=3.10 numpy -y
conda activate paletoolbox
```

### 4. Build & Run

```bash
# Development mode (clean + build + start)
pnpm run dev

# Build only
pnpm run build

# Start Electron only
pnpm start

# Clean build artifacts
pnpm run clean
```

---

## Design Principles

1. **插件化优先** - 所有功能都走 Tool System
2. **任务化执行** - 不要直接调用 C++/Python，通过 Task System
3. **UI 无状态依赖计算** - 避免 UI 卡死
4. **数据驱动** - 不要写死逻辑

---

## Unity to PaleToolBox Mapping

| Unity | PaleToolBox |
|-------|-------------|
| Editor | Electron Shell |
| Scene View | Babylon Viewport |
| Inspector | React Panel |
| Asset Pipeline | Node + C++ |
| GI / Baking | C++ / PyTorch |
| Editor Tools | Tool Plugins |

---

## License

MIT License
