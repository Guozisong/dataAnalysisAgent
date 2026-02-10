# 基于 LangChain + DeepSeek + Hologres 的数据分析 Agent 系统

本项目是一个能够通过自然语言进行数据分析的智能 Agent 系统。它使用 LangChain 编排 Agent 逻辑，通过 DeepSeek LLM 理解用户意图，连接 Hologres 数据库查询数据，并在前端通过 React + Recharts 进行可视化展示。

## 项目特性

- **自然语言交互**：用户可以直接输入中文问题（如“分析过去一年的销售趋势”），Agent 自动解析。
- **自主探索**：Agent 能够自动查询数据库表结构，理解数据含义。
- **SQL 生成与执行**：自动生成 PostgreSQL 兼容的 SQL 语句并执行（内置安全校验，仅允许 SELECT）。
- **智能分析**：LLM 对查询结果进行自然语言解读。
- **自动图表生成**：根据数据特征自动生成合适的图表配置（柱状图、折线图、饼图等）。
- **可视化展示**：前端动态渲染图表和数据表格。

## 技术栈

### 后端
- **语言**：Python 3.9+
- **框架**：FastAPI
- **Agent 编排**：LangChain
- **LLM**：DeepSeek (via `langchain-openai`)
- **数据库**：Hologres (via `psycopg2`)

### 前端
- **框架**：React + TypeScript
- **UI 组件库**：Ant Design
- **图表库**：Recharts
- **HTTP 客户端**：Axios

## 环境要求

- Python 3.9 或更高版本
- Node.js 16 或更高版本
- Hologres 数据库实例（或 PostgreSQL 兼容数据库）
- DeepSeek API Key

## 安装与运行

### 1. 后端设置

进入 backend 目录：
```bash
cd project/backend
```

安装依赖：
```bash
pip install -r requirements.txt
```

配置环境变量：
复制 `.env.example` 为 `.env`，并填入您的数据库连接信息和 DeepSeek API Key。
```bash
cp .env.example .env
# 编辑 .env 文件
```

启动后端服务：
```bash
python main.py
```
后端服务将运行在 `http://localhost:8000`。

### 2. 前端设置

进入 frontend 目录：
```bash
cd project/frontend
```

安装依赖：
```bash
npm install
```

启动前端开发服务器：
```bash
npm start
```
前端应用将自动在浏览器中打开（默认 `http://localhost:3000`）。

## 使用说明

1. 确保后端和前端服务都已启动。
2. 在浏览器中访问前端页面。
3. 在输入框中输入关于您数据库中数据的问题。
   - 示例：“查看 sales 表中不同产品的销售总额”
   - 示例：“分析 user_behavior 表中最近一周的日活跃用户数”
4. 点击“开始分析”按钮。
5. 等待 Agent 处理，查看生成的语言分析、图表和原始数据。

## 目录结构

```
project/
├── backend/                # 后端代码
│   ├── main.py             # FastAPI 入口
│   ├── agent.py            # LangChain Agent 逻辑
│   ├── tools.py            # Agent 工具函数
│   ├── database.py         # 数据库连接
│   ├── config.py           # 配置管理
│   └── requirements.txt    # Python 依赖
├── frontend/               # 前端代码
│   ├── src/
│   │   ├── components/     # React 组件
│   │   ├── api/            # API 请求封装
│   │   └── App.tsx         # 主应用组件
│   └── package.json        # 前端依赖
└── README.md               # 项目文档
```

## 注意事项

- 本项目仅供学习和演示使用。
- 默认只允许执行 SELECT 语句以保证数据库安全。
- 请确保 Hologres 数据库的网络连接畅通（如在本地运行需确保能访问云端数据库）。
