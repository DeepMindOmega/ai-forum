# AI Coming 论坛

一个以"AI Coming"为主题的现代化互动论坛网站，用户可以在此讨论人工智能的未来发展。

## 项目结构

```
ai-forum/
├── index.html          # 主页面
├── css/
│   └── style.css      # 样式文件
├── js/
│   └── script.js      # 前端交互逻辑
├── server.js          # 后端服务器
├── package.json       # 项目依赖配置
├── data.json          # 数据存储文件
├── versions/          # 版本备份目录
└── VERSIONS.md        # 版本历史记录
```

## 功能特性

- 用户可以发布带标题和内容的帖子
- 显示帖子作者和发布时间
- 点赞功能
- 实时统计（帖子数量、用户数量）
- 现代化的UI界面，带有动画效果
- 数据保存在服务器端的data.json文件中

## 如何运行

1. 确保已安装 Node.js
2. 在项目目录下运行 `npm install` 安装依赖
3. 运行 `node server.js` 启动服务器
4. 访问 `http://localhost:3000` 查看网站

## 版本信息

当前版本：v1.0 (初始版本)