document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const postForm = document.getElementById('postForm');
    const postsList = document.getElementById('postsList');
    const postCountElement = document.getElementById('postCount');
    const userCountElement = document.getElementById('userCount');
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = '搜索帖子...';
    searchInput.className = 'search-input';
    searchInput.style = 'width: 100%; padding: 12px 15px; margin-bottom: 1rem; border: 1px solid rgba(255,255,255,0.2); border-radius: 8px; background: rgba(0,0,0,0.2); color: white;';
    
    // 在帖子列表前插入搜索框
    const postsContainer = document.querySelector('.posts-container');
    if (postsContainer) {
        const h3 = postsContainer.querySelector('h3');
        if (h3) {
            h3.parentNode.insertBefore(searchInput, h3.nextSibling);
        }
    }
    
    let allPosts = []; // 存储所有帖子
    
    // 加载帖子数据
    async function loadPosts() {
        try {
            const response = await fetch('/api/posts');
            allPosts = await response.json();
            renderPosts(allPosts);
            updateStats(allPosts.length);
        } catch (error) {
            console.error('加载帖子失败:', error);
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
        }
    }
    
    // 更新统计数字
    function updateStats(postCount) {
        postCountElement.textContent = postCount;
    }
    
    // 格式化时间
    function formatDate(date) {
        const now = new Date();
        const diffMs = now - new Date(date);
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return '刚刚';
        if (diffMins < 60) return `${diffMins}分钟前`;
        if (diffHours < 24) return `${diffHours}小时前`;
        if (diffDays < 30) return `${diffDays}天前`;
        
        return new Intl.DateTimeFormat('zh-CN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(new Date(date));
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
                    <div>
                        <h4 class="post-title">${post.title}</h4>
                        <div class="post-meta">
                            <div class="post-author">发布者: ${post.author}</div>
                        </div>
                    </div>
                    <div class="post-time">${formatDate(post.timestamp)}</div>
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
                    <button class="action-btn bookmark-btn" data-id="${post.id}">
                        <i class="fas fa-bookmark"></i> 收藏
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
        
        document.querySelectorAll('.comment-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const postId = this.getAttribute('data-id');
                handleComment(postId);
            });
        });
        
        document.querySelectorAll('.share-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const postId = this.getAttribute('data-id');
                handleShare(postId);
            });
        });
    }
    
    // 处理点赞
    async function handleLike(postId) {
        try {
            // 临时更新UI
            const post = allPosts.find(p => p.id == postId);
            if (post) {
                post.likes = (post.likes || 0) + 1;
                renderPosts(allPosts);
                
                // 更新服务器
                // 注意：这里我们简单地更新本地显示，实际实现需要服务器端支持
            }
        } catch (error) {
            console.error('处理点赞失败:', error);
        }
    }
    
    // 处理评论
    function handleComment(postId) {
        alert('评论功能将在后续版本中实现');
    }
    
    // 处理分享
    function handleShare(postId) {
        if (navigator.share) {
            const post = allPosts.find(p => p.id == postId);
            if (post) {
                navigator.share({
                    title: post.title,
                    text: post.content.substring(0, 100) + '...',
                    url: window.location.href
                }).catch(console.error);
            }
        } else {
            // 复制链接到剪贴板
            const el = document.createElement('textarea');
            el.value = window.location.href;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            alert('链接已复制到剪贴板');
        }
    }
    
    // 搜索功能
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        if (!searchTerm) {
            renderPosts(allPosts);
            return;
        }
        
        const filteredPosts = allPosts.filter(post => 
            post.title.toLowerCase().includes(searchTerm) || 
            post.content.toLowerCase().includes(searchTerm) ||
            post.author.toLowerCase().includes(searchTerm)
        );
        
        renderPosts(filteredPosts);
    });
    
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
                
                // 将新帖子添加到列表开头
                allPosts.unshift(newPost);
                
                // 重置表单
                postForm.reset();
                
                // 重新渲染帖子
                renderPosts(allPosts);
                updateStats(allPosts.length);
                
                // 重新加载统计数据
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
    
    // 添加AI动画效果
    function addFloatingAnimation() {
        const floatingElements = document.querySelectorAll('.fas.fa-robot, .stat-number');
        floatingElements.forEach(el => {
            el.style.transition = 'transform 2s ease-in-out';
            setInterval(() => {
                el.style.transform = `translateY(${Math.sin(Date.now()/1000) * 5}px)`;
            }, 100);
        });
    }
    
    // 初始化页面
    loadPosts();
    loadStats();
    setTimeout(addFloatingAnimation, 1000);
});