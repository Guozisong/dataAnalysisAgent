# 数据智能分析系统项目流程详解

本文档详细描述了从用户在前端输入问题到最终看到分析结果的完整时序流程，涵盖前端交互、后端 API 处理、LangChain Agent 推理以及数据库交互的所有关键环节。

## 1. 系统初始化阶段 (Frontend)

当用户在浏览器中打开应用时，前端应用 (`App.tsx`) 初始化：

1.  **加载历史记录**：
    *   `App` 组件挂载时，从浏览器 `localStorage` 中读取 `analysis_history`。
    *   如果有历史记录，将其加载到侧边抽屉的状态中。

2.  **获取数据库元数据** (`InputPanel.tsx`):
    *   `InputPanel` 组件挂载时，立即调用 `client.ts` 中的 `getTables()` 方法。
    *   **请求**：发送 `GET /api/tables` 到后端。
    *   **后端处理** (`main.py`): 执行 SQL `SELECT table_name FROM information_schema.tables...` 获取所有公共表名。
    *   **结果**：前端将获取到的表名列表缓存到 `tables` 状态中，用于后续的输入校验。

## 2. 用户输入与提交阶段 (Frontend)

用户在输入框中输入分析需求（例如：“分析 users 表的增长趋势”）：

1.  **输入校验** (`InputPanel.tsx`):
    *   当用户点击“分析”按钮时，`handleSubmit` 函数被触发。
    *   系统会检查输入文本是否包含初始化阶段获取的任意一个表名。
    *   **拦截**：如果未检测到表名，弹出警告提示，阻止请求发送。
    *   **通过**：如果校验通过，进入提交流程。

2.  **发起请求** (`App.tsx` & `client.ts`):
    *   `App` 组件设置 `loading` 状态为 `true`。
    *   **显示加载提示**：界面展示 `LoadingTip` 组件，轮播显示“AI 正在思考...”等趣味文案。
    *   **创建 AbortController**：用于支持后续的“停止”操作。
    *   **发送请求**：调用 `analyzeQuestion`，发送 `POST /api/analyze` 请求，携带用户问题 (`question`)。

## 3. 后端处理与 Agent 推理阶段 (Backend)

后端 FastAPI 服务接收到请求：

1.  **路由处理** (`main.py`):
    *   `analyze` 异步函数被调用。
    *   初始化 LangChain Agent 执行器 (`get_agent_executor`)。

2.  **Agent 初始化** (`agent.py`):
    *   配置 LLM (DeepSeek 或 Qwen)。
    *   加载工具集：`list_tables`, `get_table_schema`, `execute_sql`, `generate_chart_config`。
    *   设置 System Prompt：包含严格的 SQL 生成规则和图表生成强制指令。

3.  **Agent 思考与执行循环** (LangChain Loop):
    *   Agent 接收用户问题，开始推理（Thinking）。
    *   **Step 1: 探索 Schema**
        *   Agent 决定调用 `list_tables` 或 `get_table_schema` 工具。
        *   后端执行相应 SQL 查询数据库元数据。
    *   **Step 2: 生成并执行 SQL**
        *   Agent 根据 Schema 和用户意图编写 SQL 查询（PostgreSQL 方言）。
        *   调用 `execute_sql` 工具。
        *   **安全检查** (`tools.py`)：正则校验确保只能执行 `SELECT`，禁止 `DROP`/`DELETE` 等危险操作。
        *   **执行**：通过 `database.py` 连接 Hologres 数据库执行查询，返回结果数据。
    *   **Step 3: 数据分析与图表配置**
        *   Agent 分析 SQL 返回的数据。
        *   **强制规则触发**：如果数据包含数值且行数 > 1，Agent **必须**调用 `generate_chart_config`。
        *   生成图表配置 JSON（指定 `chart_type`, `x_key`, `y_keys`）。
    *   **Step 4: 生成最终回答**
        *   Agent 综合以上信息，生成自然语言的分析结论。

4.  **结果提取** (`main.py`):
    *   Agent 执行完毕，返回 `output` (文本结论) 和 `intermediate_steps` (中间步骤)。
    *   后端遍历 `intermediate_steps`：
        *   提取所有 `execute_sql` 产生的 **数据列表** (`datas`)。
        *   提取所有 `generate_chart_config` 产生的 **图表配置** (`chart_configs`)。
    *   构造 `AnalyzeResponse` 对象并返回给前端。

## 4. 结果展示与交互阶段 (Frontend)

前端接收到后端返回的 JSON 响应：

1.  **状态更新** (`App.tsx`):
    *   `loading` 设为 `false`，加载提示消失。
    *   `result` 状态更新为后端返回的数据。
    *   **历史记录保存**：将当前问题保存到 `localStorage`，并更新侧边栏列表。

2.  **渲染结果** (`AnalysisResult.tsx`):
    *   **文本结论**：展示 Markdown 格式的智能分析结论。
    *   **图表渲染**：
        *   遍历 `chart_configs`。
        *   使用 `recharts` 库根据配置和对应的数据 (`datas`) 动态绘制折线图、柱状图等。
        *   **数据预处理** (`ChartRenderer.tsx`)：自动将可能为字符串的数值字段转换为 `Number`，确保图表正确显示。
    *   **数据表格**：
        *   使用 Ant Design `Table` 组件展示原始数据明细。

3.  **用户操作**:
    *   **下载**：用户点击“导出完整报告包”。
        *   前端利用 `jszip` 打包：
            *   将 SVG 图表序列化并绘制到 Canvas，导出为 `chart.png`。
            *   将数据转换为 CSV 格式 (`data.csv`)。
            *   将结论保存为 Markdown (`analysis.md`)。
        *   浏览器触发 ZIP 文件下载。
    *   **停止**：如果在加载期间点击“停止”，`AbortController` 触发，取消 HTTP 请求，后端感知连接断开并终止 Agent 推理。
    *   **历史回顾**：点击侧边栏历史记录，自动填充问题到输入框。

## 总结

整个流程是一个经典的 **RAG (Retrieval-Augmented Generation) + Tool Use** 架构：
*   **前端**负责交互体验、输入门禁和结果可视化。
*   **后端**负责流程编排、安全控制和数据转换。
*   **LLM (Agent)** 充当大脑，负责理解意图、规划路径（查表->写SQL->画图）并生成最终洞察。
