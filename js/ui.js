// UI管理模块
class UI {
    constructor() {
        this.notifications = [];
        this.modals = new Map();
        this.setupUI();
    }

    setupUI() {
        this.createNotificationContainer();
        this.setupKeyboardShortcuts();
        this.setupScrollEffects();
    }

    createNotificationContainer() {
        const container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            pointer-events: none;
        `;
        document.body.appendChild(container);
    }

    // 显示通知
    showNotification(message, type = 'info', duration = 3000) {
        const notification = this.createNotification(message, type);
        this.notifications.push(notification);
        
        // 添加到容器
        const container = document.getElementById('notification-container');
        container.appendChild(notification);
        
        // 显示动画
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // 自动移除
        setTimeout(() => {
            this.removeNotification(notification);
        }, duration);
        
        return notification;
    }

    createNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icon = this.getNotificationIcon(type);
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">${icon}</div>
                <div class="notification-message">${message}</div>
                <button class="notification-close" onclick="ui.removeNotification(this.parentElement.parentElement)">×</button>
            </div>
        `;
        
        // 添加样式
        notification.style.cssText = `
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 15px 20px;
            margin-bottom: 10px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            transform: translateX(100%);
            transition: transform 0.3s ease;
            pointer-events: auto;
            max-width: 350px;
            word-wrap: break-word;
        `;
        
        return notification;
    }

    getNotificationIcon(type) {
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        return icons[type] || icons.info;
    }

    getNotificationColor(type) {
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        return colors[type] || colors.info;
    }

    removeNotification(notification) {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
            const index = this.notifications.indexOf(notification);
            if (index > -1) {
                this.notifications.splice(index, 1);
            }
        }, 300);
    }

    // 显示加载状态
    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            if (show) {
                overlay.classList.add('show');
            } else {
                overlay.classList.remove('show');
            }
        }
    }

    // 显示成功模态框
    showSuccessModal() {
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.classList.add('show');
            this.addModalAnimation(modal);
        }
    }

    // 添加模态框动画
    addModalAnimation(modal) {
        const content = modal.querySelector('.modal-content');
        content.style.transform = 'scale(0.8)';
        content.style.opacity = '0';
        
        setTimeout(() => {
            content.style.transform = 'scale(1)';
            content.style.opacity = '1';
            content.style.transition = 'all 0.3s ease';
        }, 10);
    }

    // 关闭模态框
    closeModal(modalId) {
        const modal = document.getElementById(modalId || 'successModal');
        if (modal) {
            const content = modal.querySelector('.modal-content');
            content.style.transform = 'scale(0.8)';
            content.style.opacity = '0';
            
            setTimeout(() => {
                modal.classList.remove('show');
                content.style.transform = 'scale(1)';
                content.style.opacity = '1';
            }, 300);
        }
    }

    // 显示确认对话框
    showConfirmDialog(message, onConfirm, onCancel) {
        const dialog = this.createConfirmDialog(message, onConfirm, onCancel);
        document.body.appendChild(dialog);
        return dialog;
    }

    createConfirmDialog(message, onConfirm, onCancel) {
        const dialog = document.createElement('div');
        dialog.className = 'confirm-dialog';
        dialog.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;
        
        dialog.innerHTML = `
            <div class="dialog-content" style="
                background: white;
                padding: 2rem;
                border-radius: 10px;
                text-align: center;
                max-width: 400px;
                width: 90%;
            ">
                <h3 style="margin-bottom: 1rem; color: #333;">确认操作</h3>
                <p style="margin-bottom: 2rem; color: #666;">${message}</p>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button class="btn btn-primary" onclick="this.closest('.confirm-dialog').remove(); ${onConfirm ? onConfirm.toString() + '()' : ''}">确认</button>
                    <button class="btn btn-secondary" onclick="this.closest('.confirm-dialog').remove(); ${onCancel ? onCancel.toString() + '()' : ''}">取消</button>
                </div>
            </div>
        `;
        
        return dialog;
    }

    // 显示进度条
    showProgressBar(title, progress = 0) {
        const progressBar = document.createElement('div');
        progressBar.className = 'progress-bar-modal';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;
        
        progressBar.innerHTML = `
            <div class="progress-content" style="
                background: white;
                padding: 2rem;
                border-radius: 10px;
                text-align: center;
                min-width: 300px;
            ">
                <h3 style="margin-bottom: 1rem; color: #333;">${title}</h3>
                <div class="progress-container" style="
                    width: 100%;
                    height: 20px;
                    background: #e9ecef;
                    border-radius: 10px;
                    overflow: hidden;
                    margin-bottom: 1rem;
                ">
                    <div class="progress-fill" style="
                        width: ${progress}%;
                        height: 100%;
                        background: linear-gradient(90deg, #667eea, #764ba2);
                        transition: width 0.3s ease;
                    "></div>
                </div>
                <p class="progress-text" style="color: #666;">${progress}%</p>
            </div>
        `;
        
        document.body.appendChild(progressBar);
        return progressBar;
    }

    updateProgressBar(progressBar, progress) {
        const fill = progressBar.querySelector('.progress-fill');
        const text = progressBar.querySelector('.progress-text');
        
        if (fill) fill.style.width = progress + '%';
        if (text) text.textContent = progress + '%';
    }

    removeProgressBar(progressBar) {
        if (progressBar && progressBar.parentNode) {
            progressBar.parentNode.removeChild(progressBar);
        }
    }

    // 设置键盘快捷键
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Escape 关闭模态框
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            
            // Ctrl+Enter 开始处理
            if (e.ctrlKey && e.key === 'Enter') {
                const processBtn = document.getElementById('processBtn');
                if (processBtn && !processBtn.disabled) {
                    processBtn.click();
                }
            }
            
            // Ctrl+A 全选文件
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                const checkboxes = document.querySelectorAll('.file-checkbox');
                checkboxes.forEach(checkbox => checkbox.checked = true);
            }
        });
    }

    // 关闭所有模态框
    closeAllModals() {
        const modals = document.querySelectorAll('.success-modal, .confirm-dialog, .progress-bar-modal');
        modals.forEach(modal => {
            if (modal.classList.contains('show')) {
                modal.classList.remove('show');
            } else {
                modal.remove();
            }
        });
    }

    // 设置滚动效果
    setupScrollEffects() {
        // 平滑滚动
        document.documentElement.style.scrollBehavior = 'smooth';
        
        // 滚动时更新导航
        window.addEventListener('scroll', this.throttle(() => {
            this.updateNavigationOnScroll();
        }, 100));
    }

    updateNavigationOnScroll() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    // 节流函数
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // 显示工具提示
    showTooltip(element, text) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = text;
        tooltip.style.cssText = `
            position: absolute;
            background: #333;
            color: white;
            padding: 5px 10px;
            border-radius: 4px;
            font-size: 12px;
            z-index: 10000;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 5 + 'px';
        
        setTimeout(() => {
            tooltip.style.opacity = '1';
        }, 10);
        
        return tooltip;
    }

    hideTooltip(tooltip) {
        if (tooltip) {
            tooltip.style.opacity = '0';
            setTimeout(() => {
                if (tooltip.parentNode) {
                    tooltip.parentNode.removeChild(tooltip);
                }
            }, 300);
        }
    }

    // 显示文件预览
    showFilePreview(file) {
        const preview = document.createElement('div');
        preview.className = 'file-preview-modal';
        preview.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;
        
        preview.innerHTML = `
            <div class="preview-content" style="
                background: white;
                padding: 2rem;
                border-radius: 10px;
                text-align: center;
                max-width: 500px;
                width: 90%;
            ">
                <h3 style="margin-bottom: 1rem; color: #333;">文件预览</h3>
                <div class="file-info" style="margin-bottom: 1rem;">
                    <p><strong>文件名:</strong> ${file.name}</p>
                    <p><strong>大小:</strong> ${this.formatFileSize(file.size)}</p>
                    <p><strong>类型:</strong> ${file.type || '未知'}</p>
                </div>
                <button class="btn btn-primary" onclick="this.closest('.file-preview-modal').remove()">关闭</button>
            </div>
        `;
        
        document.body.appendChild(preview);
        return preview;
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // 添加动画效果
    addAnimation(element, animationClass) {
        element.classList.add(animationClass);
        setTimeout(() => {
            element.classList.remove(animationClass);
        }, 1000);
    }

    // 创建加载动画
    createLoadingSpinner() {
        const spinner = document.createElement('div');
        spinner.className = 'loading-spinner';
        spinner.innerHTML = `
            <div class="spinner"></div>
            <p>加载中...</p>
        `;
        
        spinner.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: white;
        `;
        
        return spinner;
    }
}

// 添加UI相关的CSS样式
const uiStyles = `
.notification-content {
    display: flex;
    align-items: center;
    gap: 10px;
}

.notification-icon {
    font-size: 18px;
    font-weight: bold;
}

.notification-message {
    flex: 1;
}

.notification-close {
    background: none;
    border: none;
    color: white;
    font-size: 18px;
    cursor: pointer;
    padding: 0;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.notification-close:hover {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
}

.spinner {
    width: 40px;
    height: 40px;
    border: 4px solid rgba(255, 255, 255, 0.3);
    border-top: 4px solid white;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.tooltip {
    font-family: inherit;
}

.file-preview-modal .file-info p {
    margin: 0.5rem 0;
    color: #666;
}
`;

// 添加样式到页面
const uiStyleSheet = document.createElement('style');
uiStyleSheet.textContent = uiStyles;
document.head.appendChild(uiStyleSheet);
