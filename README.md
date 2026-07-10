# 大胜顶尖模型站 - Zeabur 部署指南

## 快速部署

### 1. 推送代码到 Git
```bash
cd dasheng-chat
git init
git add .
git commit -m "大胜顶尖模型站"
git push origin main
```

### 2. 在 Zeabur 创建项目
1. 登录 https://zeabur.com
2. 新建项目 → 选择 Git 仓库
3. Zeabur 自动识别 Node.js 项目
4. 构建命令: `npm install`
5. 启动命令: `node server.js`

### 3. 配置持久化存储（重要！）
1. 在服务设置中添加 Volume
2. 挂载路径: `/app/data`
3. 卷名称: `dasheng-data`
4. 这确保 SQLite 数据库不会丢失

### 4. 配置环境变量
| 变量名 | 值 | 说明 |
|--------|-----|------|
| `JWT_SECRET` | 你的随机密钥 | JWT 签名密钥，建议32位以上 |
| `PORT` | 自动分配 | Zeabur 自动注入 |

### 5. 部署完成
- 管理员: dasheng / 511417
- 访问 /admin 进入管理后台
- 先在模型管理中添加 AI 模型
- 再在激活码管理中生成激活码

## 功能清单

### 前台（普通用户）
- 注册/登录（不支持找回密码）
- 多会话管理（新建/切换/删除/重命名）
- SSE 流式对话
- Markdown + 代码高亮渲染
- 图片/文件上传
- 消息复制
- 对话导出（Markdown）
- 模型选择（带图标）
- 激活码激活

### 用户设置（左下角）
- 基本资料（昵称、头像颜色、修改密码）
- 系统提示词设置
- 数据管理（清空对话、查看账号信息）
- 关于页面

### 激活系统
- 激活码格式: DASHENG-XXXX-XXXX-XXXX
- 时长选项: 30天/90天/180天/365天
- 未激活永久有效
- 激活后从激活日期开始倒计时
- 价格: 2元/月，24元/年
- 联系方式: QQ 3825645267

### 管理后台
- 仪表盘（用户/会话/消息/模型/激活码统计）
- 模型管理（增删改查，自动匹配SVG图标）
- 用户管理（查看/禁用/取消激活）
- 激活码管理（批量生成/复制/废除/删除）
- 对话监控（查看所有用户对话/删除）

## 技术栈
- 后端: Node.js + Express
- 数据库: SQLite (better-sqlite3)
- 前端: 原生 HTML/CSS/JS
- 认证: JWT
- 流式: SSE (Server-Sent Events)
- 文件上传: Multer
- Markdown: marked.js + DOMPurify + highlight.js (CDN)

## 本地运行
```bash
npm install
node server.js
# 访问 http://localhost:3000
```
