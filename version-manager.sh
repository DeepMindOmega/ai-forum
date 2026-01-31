#!/bin/bash

# AI Forum Version Manager
# 用于管理不同版本的AI论坛网站

VERSION_DIR="./versions"
CURRENT_DIR="./current-version"

echo "AI Coming 论坛版本管理器"
echo "========================="

case "$1" in
    "list" | "ls")
        echo "可用版本:"
        for dir in $VERSION_DIR/*/; do
            if [ -d "$dir" ]; then
                version=$(basename "$dir")
                echo "  - $version"
            fi
        done
        ;;
    
    "switch" | "use")
        if [ -z "$2" ]; then
            echo "用法: $0 switch <version-name>"
            echo "例如: $0 switch v1.0-initial-ai-forum"
            exit 1
        fi
        
        TARGET_DIR="$VERSION_DIR/$2"
        if [ ! -d "$TARGET_DIR" ]; then
            echo "错误: 版本 '$2' 不存在"
            echo "请使用 '$0 list' 查看可用版本"
            exit 1
        fi
        
        echo "切换到版本: $2"
        
        # 备份当前文件（如果不是符号链接）
        if [ ! -L "index.html" ] && [ -f "index.html" ]; then
            TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
            mkdir -p "./backups"
            cp index.html "./backups/index_$TIMESTAMP.html" 2>/dev/null
            cp -r css "./backups/css_$TIMESTAMP/" 2>/dev/null
            cp -r js "./backups/js_$TIMESTAMP/" 2>/dev/null
            cp server.js "./backups/server_$TIMESTAMP.js" 2>/dev/null
            echo "已备份当前版本到 ./backups/"
        fi
        
        # 删除当前文件
        rm -f index.html server.js package.json
        rm -rf css js
        
        # 复制新版本文件
        cp "$TARGET_DIR/index.html" ./
        cp "$TARGET_DIR/server.js" ./
        cp "$TARGET_DIR/package.json" . 2>/dev/null || echo "package.json not found in version, using current one"
        cp -r "$TARGET_DIR/css" ./
        cp -r "$TARGET_DIR/js" ./
        
        echo "成功切换到版本: $2"
        ;;
    
    "current")
        echo "当前版本信息:"
        if [ -f "VERSION_INFO" ]; then
            cat VERSION_INFO
        else
            echo "未知版本 - 手动部署"
        fi
        ;;
    
    "deploy")
        if [ -z "$2" ]; then
            echo "用法: $0 deploy <version-name>"
            echo "例如: $0 deploy v2.0-enhanced-ai-forum"
            exit 1
        fi
        
        $0 switch "$2"
        if [ $? -eq 0 ]; then
            echo "版本已切换，正在重启服务器..."
            pkill -f "node server.js" 2>/dev/null
            sleep 2
            nohup node server.js > server.log 2>&1 &
            echo "服务器已重启，访问 http://localhost:3000"
        fi
        ;;
    
    "backup")
        TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
        BACKUP_NAME="backup_$TIMESTAMP"
        mkdir -p "./backups/$BACKUP_NAME"
        
        cp index.html "./backups/$BACKUP_NAME/" 2>/dev/null
        cp server.js "./backups/$BACKUP_NAME/" 2>/dev/null
        cp package.json "./backups/$BACKUP_NAME/" 2>/dev/null
        cp -r css "./backups/$BACKUP_NAME/" 2>/dev/null
        cp -r js "./backups/$BACKUP_NAME/" 2>/dev/null
        cp data.json "./backups/$BACKUP_NAME/" 2>/dev/null || echo "data.json not found"
        
        echo "已创建备份: $BACKUP_NAME"
        ;;
    
    *)
        echo "用法:"
        echo "  $0 list                    - 列出所有可用版本"
        echo "  $0 switch <version>        - 切换到指定版本"
        echo "  $0 deploy <version>        - 部署指定版本并重启服务器"
        echo "  $0 current                 - 显示当前版本"
        echo "  $0 backup                  - 创建当前版本的备份"
        echo ""
        echo "示例:"
        echo "  $0 list"
        echo "  $0 switch v2.0-enhanced-ai-forum"
        echo "  $0 deploy v3.0-advanced-ai-forum"
        ;;
esac