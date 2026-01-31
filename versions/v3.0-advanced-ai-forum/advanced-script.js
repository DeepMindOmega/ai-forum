document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const postForm = document.getElementById('postForm');
    const postsList = document.getElementById('postsList');
    const postCountElement = document.getElementById('postCount');
    const userCountElement = document.getElementById('userCount');
    const searchInput = document.querySelector('.search-input');
    
    let allPosts = []; // 存储所有帖子
    let currentUser = localStorage.getItem('currentUser') || null;
    
    // 更新用户界面
    function updateUserInterface() {
        const nav = document.querySelector('.nav');
        if (currentUser) {
            const userMenu = document.createElement('div');
            userMenu.className = 'user-menu';
            userMenu.innerHTML = `
                <span class="current-user">欢迎, ${currentUser}</span>
                <button class="logout-btn" onclick="logout()">退出</button>
            `;
            nav.appendChild(userMenu);
        } else {
            const loginBtn = document.createElement('button');
            loginBtn.className = 'login-btn';
            loginBtn.textContent = '登录';
            loginBtn.onclick = showLoginModal;
            nav.appendChild(loginBtn);
        }
    }
    
    // 显示登录模态框
    function showLoginModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close">&times;</span>
                <h3>用户登录</h3>
                <input type="text" id="usernameInput" placeholder="输入用户名" />
                <button id="loginSubmit">登录</button>
            </div>
        `;
        document.body.appendChild(modal);
        
        document.querySelector('.close').onclick = function() {
            document.body.removeChild(modal);
        }
        
        document.getElementById('loginSubmit').onclick = function() {
            const username = document.getElementById('usernameInput').value.trim();
            if (username) {
                localStorage.setItem('currentUser', username);
                currentUser = username;
                document.body.removeChild(modal);
                updateUserInterface();
                alert(`欢迎回来, ${username}!`);
            }
        }
        
        window.onclick = function(event) {
            if (event.target === modal) {
                document.body.removeChild(modal);
            }
        }
    }
    
    // 登出功能
    function logout() {
        localStorage.removeItem('currentUser');
        currentUser = null;
        const userMenu = document.querySelector('.user-menu');
        if (userMenu) userMenu.remove();
        updateUserInterface();
        alert('已退出登录');
    }
    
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
            
            // 检查是否为当前用户发布的帖子
            const isOwnPost = currentUser && post.author === currentUser;
            
            postElement.innerHTML = `
                <div class="post-header">
                    <div>
                        <h4 class="post-title">${post.title}</h4>
                        <div class="post-meta">
                            <div class="post-author">发布者: ${post.author}${isOwnPost ? ' <span class="own-post-tag">(您的帖子)</span>' : ''}</div>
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
                    ${isOwnPost ? `<button class="action-btn edit-btn" data-id="${post.id}">
                        <i class="fas fa-edit"></i> 编辑
                    </button>` : ''}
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
        
        // 添加编辑按钮事件
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const postId = this.getAttribute('data-id');
                editPost(postId);
            });
        });
    }
    
    // 编辑帖子
    function editPost(postId) {
        if (!currentUser) {
            alert('请先登录以编辑您的帖子');
            showLoginModal();
            return;
        }
        
        const post = allPosts.find(p => p.id == postId);
        if (!post) return;
        
        if (post.author !== currentUser) {
            alert('您只能编辑自己的帖子');
            return;
        }
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close">&times;</span>
                <h3>编辑帖子</h3>
                <input type="text" id="editTitle" value="${post.title}" placeholder="帖子标题" />
                <textarea id="editContent" placeholder="写下您的想法..." rows="4">${post.content}</textarea>
                <button id="saveEdit">保存修改</button>
            </div>
        `;
        document.body.appendChild(modal);
        
        document.querySelector('.close').onclick = function() {
            document.body.removeChild(modal);
        }
        
        document.getElementById('saveEdit').onclick = async function() {
            const newTitle = document.getElementById('editTitle').value.trim();
            const newContent = document.getElementById('editContent').value.trim();
            
            if (!newTitle || !newContent) {
                alert('请填写所有必填字段！');
                return;
            }
            
            // 这里可以添加更新帖子的API调用
            post.title = newTitle;
            post.content = newContent;
            
            // 重新渲染帖子
            renderPosts(allPosts);
            document.body.removeChild(modal);
            alert('帖子已更新！');
        }
        
        window.onclick = function(event) {
            if (event.target === modal) {
                document.body.removeChild(modal);
            }
        }
    }
    
    // 处理点赞
    async function handleLike(postId) {
        try {
            // 临时更新UI
            const post = allPosts.find(p => p.id == postId);
            if (post) {
                post.likes = (post.likes || 0) + 1;
                renderPosts(allPosts);
            }
        } catch (error) {
            console.error('处理点赞失败:', error);
        }
    }
    
    // 处理评论
    function handleComment(postId) {
        // 创建评论模态框
        const post = allPosts.find(p => p.id == postId);
        if (!post) return;
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content large-modal">
                <span class="close">&times;</span>
                <h3>评论 - ${post.title}</h3>
                <div class="comments-section">
                    <div class="add-comment">
                        <textarea id="commentInput" placeholder="写下您的评论..." rows="3"></textarea>
                        <button id="addCommentBtn">发表评论</button>
                    </div>
                    <div id="commentsList" class="comments-list">
                        <!-- 评论将在这里显示 -->
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
        // 这里可以加载评论，但现在我们只是展示一个简单的评论框
        document.getElementById('addCommentBtn').onclick = function() {
            const commentText = document.getElementById('commentInput').value.trim();
            if (commentText) {
                alert('评论功能将在完整版中实现');
                document.getElementById('commentInput').value = '';
            }
        };
        
        document.querySelector('.close').onclick = function() {
            document.body.removeChild(modal);
        }
        
        window.onclick = function(event) {
            if (event.target === modal) {
                document.body.removeChild(modal);
            }
        }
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
    if (searchInput) {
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
    }
    
    // 处理表单提交
    postForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!currentUser) {
            alert('请先登录以发布帖子');
            showLoginModal();
            return;
        }
        
        const title = document.getElementById('postTitle').value.trim();
        const content = document.getElementById('postContent').value.trim();
        const author = currentUser; // 使用当前登录用户
        
        if (!title || !content) {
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
    
    // 添加AI助手功能
    function addAIAssistant() {
        const aiAssistant = document.createElement('div');
        aiAssistant.className = 'ai-assistant';
        aiAssistant.innerHTML = `
            <div class="ai-toggle" id="aiToggle">
                <i class="fas fa-robot"></i>
            </div>
            <div class="ai-panel" id="aiPanel">
                <div class="ai-header">
                    <h4>AI 助手</h4>
                    <span class="ai-close" id="aiClose">&times;</span>
                </div>
                <div class="ai-content">
                    <p>您好！我是AI助手，可以帮助您：</p>
                    <ul>
                        <li>回答关于AI的问题</li>
                        <li>建议讨论话题</li>
                        <li>帮助撰写帖子</li>
                    </ul>
                    <div class="ai-input-area">
                        <input type="text" id="aiInput" placeholder="向AI助手提问...">
                        <button id="aiSubmit">发送</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(aiAssistant);
        
        // 绑定AI助手事件
        document.getElementById('aiToggle').addEventListener('click', function() {
            document.getElementById('aiPanel').classList.toggle('active');
        });
        
        document.getElementById('aiClose').addEventListener('click', function() {
            document.getElementById('aiPanel').classList.remove('active');
        });
        
        document.getElementById('aiSubmit').addEventListener('click', function() {
            const question = document.getElementById('aiInput').value;
            if (question) {
                // 模拟AI回答
                alert(`AI助手回复: 关于"${question}"，建议您可以发布一个相关帖子与社区讨论！`);
                document.getElementById('aiInput').value = '';
            }
        });
    }
    
    // 初始化页面
    loadPosts();
    loadStats();
    updateUserInterface();
    setTimeout(addAIAssistant, 2000); // 页面加载2秒后显示AI助手
});