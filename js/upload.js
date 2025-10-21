// 上传处理模块
class UploadHandler {
    constructor() {
        this.maxConcurrentUploads = 3;
        this.uploadQueue = [];
        this.activeUploads = 0;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // 文件选择事件
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        }

        // 拖拽事件
        const uploadArea = document.getElementById('uploadArea');
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
            uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
            uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
            uploadArea.addEventListener('click', () => this.triggerFileSelect());
        }
    }

    handleFileSelect(event) {
        const files = Array.from(event.target.files);
        this.processFiles(files);
    }

    handleDragOver(event) {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.classList.add('dragover');
    }

    handleDragLeave(event) {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.classList.remove('dragover');
    }

    handleDrop(event) {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.classList.remove('dragover');
        
        const files = Array.from(event.dataTransfer.files);
        this.processFiles(files);
    }

    triggerFileSelect() {
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.click();
        }
    }

    async processFiles(files) {
        const validFiles = files.filter(file => this.validateFile(file));
        
        if (validFiles.length === 0) {
            this.showNotification('请选择有效的压缩包或视频文件', 'error');
            return;
        }

        // 添加到上传队列
        validFiles.forEach(file => {
            const uploadTask = {
                id: this.generateId(),
                file: file,
                status: 'pending',
                progress: 0,
                error: null
            };
            this.uploadQueue.push(uploadTask);
        });

        // 开始处理队列
        this.processQueue();
    }

    async processQueue() {
        while (this.uploadQueue.length > 0 && this.activeUploads < this.maxConcurrentUploads) {
            const task = this.uploadQueue.shift();
            this.activeUploads++;
            this.processFile(task);
        }
    }

    async processFile(task) {
        try {
            task.status = 'processing';
            this.updateFileStatus(task);

            // 模拟文件处理进度
            for (let progress = 0; progress <= 100; progress += 10) {
                task.progress = progress;
                this.updateFileProgress(task);
                await this.delay(100);
            }

            // 实际处理文件
            const processedFile = await this.processFileContent(task.file);
            task.processedFile = processedFile;
            task.status = 'completed';
            this.updateFileStatus(task);

        } catch (error) {
            console.error('处理文件失败:', error);
            task.status = 'error';
            task.error = error.message;
            this.updateFileStatus(task);
        } finally {
            this.activeUploads--;
            this.processQueue(); // 处理下一个文件
        }
    }

    async processFileContent(file) {
        // 这里实现实际的文件处理逻辑
        // 目前返回原始文件作为示例
        return file;
    }

    validateFile(file) {
        // 不限制文件大小 - 支持任意大小的文件

        // 检查文件类型
        const validTypes = this.getValidFileTypes();
        const fileExtension = file.name.split('.').pop().toLowerCase();
        
        if (!validTypes.includes(fileExtension)) {
            this.showNotification(`不支持的文件格式: ${fileExtension}`, 'error');
            return false;
        }

        return true;
    }

    getValidFileTypes() {
        return [
            // 压缩包格式
            'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'lz4', 'zst',
            'cab', 'iso', 'dmg', 'pkg', 'deb', 'rpm', 'msi',
            // 视频格式
            'mp4', 'avi', 'mov', 'mkv', 'webm', 'flv', 'wmv', '3gp', 'asf',
            'm4v', 'mpg', 'mpeg', 'vob', 'ogv', 'mts', 'm2ts', 'ts'
        ];
    }

    updateFileStatus(task) {
        const fileItem = document.querySelector(`[data-file-id="${task.id}"]`);
        if (fileItem) {
            const statusElement = fileItem.querySelector('.file-status');
            if (statusElement) {
                statusElement.textContent = this.getStatusText(task.status);
                statusElement.className = `file-status ${task.status}`;
            }
        }
    }

    updateFileProgress(task) {
        const fileItem = document.querySelector(`[data-file-id="${task.id}"]`);
        if (fileItem) {
            const progressBar = fileItem.querySelector('.file-progress-bar');
            if (progressBar) {
                progressBar.style.width = task.progress + '%';
            }
        }
    }

    getStatusText(status) {
        const statusTexts = {
            pending: '等待处理',
            processing: '处理中',
            completed: '已完成',
            error: '处理失败'
        };
        return statusTexts[status] || '未知状态';
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // 添加样式
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
        `;
        
        // 设置背景颜色
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // 添加到页面
        document.body.appendChild(notification);
        
        // 自动移除
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // 批量操作
    selectAllFiles() {
        const checkboxes = document.querySelectorAll('.file-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = true;
        });
        this.updateBatchActions();
    }

    deselectAllFiles() {
        const checkboxes = document.querySelectorAll('.file-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
        });
        this.updateBatchActions();
    }

    updateBatchActions() {
        const checkedBoxes = document.querySelectorAll('.file-checkbox:checked');
        const batchActions = document.querySelector('.batch-actions');
        
        if (batchActions) {
            batchActions.style.display = checkedBoxes.length > 0 ? 'flex' : 'none';
        }
    }

    // 获取选中的文件
    getSelectedFiles() {
        const checkedBoxes = document.querySelectorAll('.file-checkbox:checked');
        return Array.from(checkedBoxes).map(checkbox => {
            const fileId = checkbox.closest('.file-item').dataset.fileId;
            return this.uploadQueue.find(task => task.id === fileId);
        }).filter(task => task);
    }

    // 删除选中的文件
    removeSelectedFiles() {
        const selectedFiles = this.getSelectedFiles();
        selectedFiles.forEach(task => {
            const index = this.uploadQueue.findIndex(t => t.id === task.id);
            if (index > -1) {
                this.uploadQueue.splice(index, 1);
            }
            
            // 从DOM中移除
            const fileItem = document.querySelector(`[data-file-id="${task.id}"]`);
            if (fileItem) {
                fileItem.remove();
            }
        });
        
        this.updateBatchActions();
        this.showNotification(`已删除 ${selectedFiles.length} 个文件`, 'info');
    }

    // 下载选中的文件
    downloadSelectedFiles() {
        const selectedFiles = this.getSelectedFiles();
        const completedFiles = selectedFiles.filter(task => task.status === 'completed');
        
        if (completedFiles.length === 0) {
            this.showNotification('没有可下载的文件', 'warning');
            return;
        }
        
        completedFiles.forEach(task => {
            this.downloadFile(task.processedFile, task.file.name);
        });
        
        this.showNotification(`已开始下载 ${completedFiles.length} 个文件`, 'success');
    }

    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename.replace(/\.[^/.]+$/, '.png'); // 改为.png扩展名
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // 获取上传统计
    getUploadStats() {
        const stats = {
            total: this.uploadQueue.length,
            pending: 0,
            processing: 0,
            completed: 0,
            error: 0,
            totalSize: 0
        };
        
        this.uploadQueue.forEach(task => {
            stats[task.status]++;
            stats.totalSize += task.file.size;
        });
        
        return stats;
    }

    // 清除所有文件
    clearAllFiles() {
        this.uploadQueue = [];
        this.activeUploads = 0;
        
        const fileList = document.getElementById('fileList');
        if (fileList) {
            fileList.innerHTML = '<p class="no-files">暂无文件</p>';
        }
        
        this.showNotification('已清除所有文件', 'info');
    }

    // 重试失败的文件
    retryFailedFiles() {
        const failedFiles = this.uploadQueue.filter(task => task.status === 'error');
        
        if (failedFiles.length === 0) {
            this.showNotification('没有失败的文件需要重试', 'info');
            return;
        }
        
        failedFiles.forEach(task => {
            task.status = 'pending';
            task.progress = 0;
            task.error = null;
            this.updateFileStatus(task);
        });
        
        this.processQueue();
        this.showNotification(`已重试 ${failedFiles.length} 个失败的文件`, 'success');
    }
}

// 添加上传相关的CSS动画
const uploadStyles = `
@keyframes slideInRight {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

@keyframes slideOutRight {
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(100%);
        opacity: 0;
    }
}

.notification {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border-left: 4px solid rgba(255, 255, 255, 0.3);
}

.file-checkbox {
    margin-right: 10px;
    transform: scale(1.2);
}

.batch-actions {
    display: none;
    margin-top: 10px;
    padding: 10px;
    background: #f8f9fa;
    border-radius: 5px;
}

.batch-actions button {
    margin: 0 5px;
    padding: 5px 10px;
    border: none;
    border-radius: 3px;
    cursor: pointer;
    font-size: 12px;
}

.batch-actions .remove-selected {
    background: #dc3545;
    color: white;
}

.batch-actions .download-selected {
    background: #28a745;
    color: white;
}

.batch-actions .retry-failed {
    background: #ffc107;
    color: black;
}
`;

// 添加样式到页面
const styleSheet = document.createElement('style');
styleSheet.textContent = uploadStyles;
document.head.appendChild(styleSheet);
