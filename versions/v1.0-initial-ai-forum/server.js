const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const app = express();
const PORT = 3000;

// 中间件
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// 数据文件路径
const DATA_FILE = path.join(__dirname, 'data.json');

// 读取数据
async function readData() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // 如果文件不存在，返回默认数据
        return { posts: [], userCount: 100 };
    }
}

// 写入数据
async function writeData(data) {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// 初始化数据文件
async function init() {
    try {
        await fs.access(DATA_FILE);
    } catch {
        // 文件不存在，创建默认数据
        await writeData({ posts: [], userCount: 100 });
    }
}

init();

// 主页路由
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API 路由 - 获取所有帖子
app.get('/api/posts', async (req, res) => {
    try {
        const data = await readData();
        res.json(data.posts);
    } catch (error) {
        res.status(500).json({ error: '获取帖子失败' });
    }
});

// API 路由 - 创建新帖子
app.post('/api/posts', async (req, res) => {
    try {
        const { title, content, author } = req.body;
        
        if (!title || !content || !author) {
            return res.status(400).json({ error: '缺少必要字段' });
        }
        
        const newPost = {
            id: Date.now(),
            title,
            content,
            author,
            timestamp: new Date().toISOString(),
            likes: 0,
            comments: 0
        };
        
        const data = await readData();
        data.posts.unshift(newPost);
        await writeData(data);
        
        res.json(newPost);
    } catch (error) {
        res.status(500).json({ error: '创建帖子失败' });
    }
});

// API 路由 - 获取统计数据
app.get('/api/stats', async (req, res) => {
    try {
        const data = await readData();
        res.json({
            postCount: data.posts.length,
            userCount: data.userCount
        });
    } catch (error) {
        res.status(500).json({ error: '获取统计数据失败' });
    }
});

console.log(`AI Coming 论坛运行在 http://localhost:${PORT}`);
app.listen(PORT, () => {
    console.log(`服务器已在端口 ${PORT} 上启动`);
    console.log(`访问 http://localhost:${PORT} 查看网站`);
});