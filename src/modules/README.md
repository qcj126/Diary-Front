# Frontend modules

DiaryLove 前端只保留一条产品主线：登录后直接进入恋爱纪念册。

- `auth`：登录、注册、密码重置与会话。
- `love-dashboard`：登录后的轻量入口，仅负责加载恋爱纪念册。
- `love-records`：情侣关系、纪念日、时间线、相册、足迹、年度回顾和 AI 情感分析。
- `ai-results`：恋爱记录内部使用的 AI 任务查询与本地任务跟踪，不再提供独立页面。
- `shared`：Toast 等公共界面能力。

后端地址统一维护在 `src/api/endpoints.js`，业务组件不直接拼接 URL。
