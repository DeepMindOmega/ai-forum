document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const postForm = document.getElementById('postForm');
    const postsList = document.getElementById('postsList');
    const postCountElement = document.getElementById('postCount');
    const userCountElement = document.getElementById('userCount');
    
    // 加载帖子数据
    async function loadPosts() {
        try {
            const response = await fetch('/api/posts');
            const posts = await response.json();
            renderPosts(posts);
            updateStats(posts.length);
        } catch (error) {
            console.error('加载帖子失败:', error);
            // 如果API失败，尝试从localStorage加载（用于离线模式）
            const posts = JSON.parse(localStorage.getItem('aiposts')) || [];
            renderPosts(posts);
            updateStats(posts.length);
        }
    }
    
    // 加载统计数据
    async function loadStats() {
        try {
            const response = await fetch('/api/stats');
            const stats = await response.json();
            postCountElement.textContent = stats.postCount;
            userCountElement.textContent = stats.userCount;
        } catch (error) {
            console.error('加载统计数据失败:', error);
            // 如果API失败，尝试从localStorage加载
            const posts = JSON.parse(localStorage.getItem('aiposts')) || [];
            postCountElement.textContent = posts.length;
            userCountElement.textContent = localStorage.getItem('aicount') || 100;
        }
    }
    
    // 更新统计数字
    function updateStats(postCount) {
        postCountElement.textContent = postCount;
    }
    
    // 格式化时间
    function formatDate(date) {
        return new Intl.DateTimeFormat('zh-CN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }
    
    // 渲染帖子列表
    function renderPosts(posts) {
        postsList.innerHTML = '';
        
        if (posts.length === 0) {
            postsList.innerHTML = '<p style="color: #aaa; text-align: center; padding: 2rem;">暂无帖子，成为第一个发表观点的人吧！</p>';
            return;
        }
        
        // 按时间倒序排列
        const sortedPosts = [...posts].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        sortedPosts.forEach(post => {
            const postElement = document.createElement('div');
            postElement.className = 'post-card';
            postElement.innerHTML = `
                <div class="post-header">
                    <h4 class="post-title">${post.title}</h4>
                    <div class="post-meta">
                        <div class="post-author">发布者: ${post.author}</div>
                        <div class="post-time">${formatDate(new Date(post.timestamp))}</div>
                    </div>
                </div>
                <div class="post-content">
                    <p>${post.content}</p>
                </div>
                <div class="post-actions">
                    <button class="action-btn like-btn" data-id="${post.id}">
                        <i class="fas fa-thumbs-up"></i> 赞 (${post.likes || 0})
                    </button>
                    <button class="action-btn comment-btn" data-id="${post.id}">
                        <i class="fas fa-comment"></i> 评论 (${post.comments || 0})
                    </button>
                    <button class="action-btn share-btn" data-id="${post.id}">
                        <i class="fas fa-share"></i> 分享
                    </button>
                </div>
            `;
            postsList.appendChild(postElement);
        });
        
        // 添加事件监听器
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const postId = this.getAttribute('data-id');
                handleLike(postId);
            });
        });
    }
    
    // 处理点赞
    async function handleLike(postId) {
        // 这里可以添加实际的点赞逻辑
        // 目前我们只是更新本地显示
        const posts = await getPosts();
        const post = posts.find(p => p.id == postId);
        if (post) {
            post.likes = (post.likes || 0) + 1;
            renderPosts(posts);
        }
    }
    
    // 获取帖子（优先使用API，失败则使用本地存储）
    async function getPosts() {
        try {
            const response = await fetch('/api/posts');
            return await response.json();
        } catch (error) {
            console.error('获取帖子失败:', error);
            return JSON.parse(localStorage.getItem('aiposts')) || [];
        }
    }
    
    // 处理表单提交
    postForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const title = document.getElementById('postTitle').value.trim();
        const content = document.getElementById('postContent').value.trim();
        const author = document.getElementById('postAuthor').value.trim();
        
        if (!title || !content || !author) {
            alert('请填写所有必填字段！');
            return;
        }
        
        // 提交到服务器
        try {
            const response = await fetch('/api/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ title, content, author })
            });
            
            if (response.ok) {
                const newPost = await response.json();
                
                // 重置表单
                postForm.reset();
                
                // 重新加载帖子
                loadPosts();
                loadStats();
                
                alert('帖子发布成功！');
            } else {
                throw new Error('发布失败');
            }
        } catch (error) {
            console.error('提交帖子失败:', error);
            alert('发布失败，请稍后重试');
        }
    });
    
    // 初始化页面
    loadPosts();
    loadStats();
});