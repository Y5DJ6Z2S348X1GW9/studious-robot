// 主JavaScript文件 - 应用程序入口点
class FileDisguiseApp {
    constructor() {
        this.files = [];
        this.isProcessing = false;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupNavigation();
        this.setupScrollAnimations();
        this.setupFileHandlers();
    }

    setupEventListeners() {
        // 文件输入事件
        const fileInput = document.getElementById('fileInput');
        const uploadArea = document.getElementById('uploadArea');
        
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // 拖拽事件
        uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        
        // 处理按钮事件
        document.getElementById('processBtn').addEventListener('click', () => this.processFiles());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearFiles());
        
        // 模态框事件
        document.getElementById('closeModalBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('downloadBtn').addEventListener('click', () => this.downloadFiles());
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('section[id]');
        
        // 平滑滚动
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetSection = document.getElementById(targetId);
                
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // 更新活动状态
                    navLinks.forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            });
        });
        
        // 滚动时更新导航状态
        window.addEventListener('scroll', () => {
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
        });
    }

    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fadeIn');
                }
            });
        }, observerOptions);
        
        // 观察需要动画的元素
        const animatedElements = document.querySelectorAll('.feature-card, .step, .stat-item');
        animatedElements.forEach(el => observer.observe(el));
    }

    setupFileHandlers() {
        // 初始化文件处理器
        this.fileHandler = new FileHandler();
        this.processor = new FileProcessor();
        this.ui = new UI();
    }

    handleFileSelect(event) {
        const files = Array.from(event.target.files);
        this.addFiles(files);
    }

    handleDragOver(event) {
        event.preventDefault();
        event.currentTarget.classList.add('dragover');
    }

    handleDragLeave(event) {
        event.currentTarget.classList.remove('dragover');
    }

    handleDrop(event) {
        event.preventDefault();
        event.currentTarget.classList.remove('dragover');
        
        const files = Array.from(event.dataTransfer.files);
        this.addFiles(files);
    }

    addFiles(files) {
        const validFiles = files.filter(file => this.validateFile(file));
        
        if (validFiles.length === 0) {
            this.ui.showNotification('请选择有效的压缩包或视频文件', 'error');
            return;
        }
        
        validFiles.forEach(file => {
            const fileObj = {
                id: Date.now() + Math.random(),
                file: file,
                name: file.name,
                size: file.size,
                type: this.getFileType(file),
                status: 'pending',
                progress: 0,
                disguisedFile: null
            };
            
            this.files.push(fileObj);
        });
        
        this.updateFileList();
        this.updateButtons();
        this.ui.showNotification(`已添加 ${validFiles.length} 个文件`, 'success');
    }

    validateFile(file) {
        const validTypes = [
            // 压缩包格式
            'application/zip',
            'application/x-rar-compressed',
            'application/x-7z-compressed',
            'application/x-tar',
            'application/gzip',
            'application/x-bzip2',
            'application/x-lzma',
            'application/x-xz',
            'application/x-lz4',
            'application/x-zstd',
            // 视频格式
            'video/mp4',
            'video/avi',
            'video/quicktime',
            'video/x-msvideo',
            'video/x-matroska',
            'video/webm',
            'video/x-flv',
            'video/x-ms-wmv',
            'video/3gpp',
            'video/x-ms-asf'
        ];
        
        // 检查MIME类型
        if (validTypes.includes(file.type)) {
            return true;
        }
        
        // 检查文件扩展名
        const extension = file.name.split('.').pop().toLowerCase();
        const validExtensions = [
            'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'lz4', 'zst',
            'mp4', 'avi', 'mov', 'mkv', 'webm', 'flv', 'wmv', '3gp', 'asf'
        ];
        
        return validExtensions.includes(extension);
    }

    getFileType(file) {
        const extension = file.name.split('.').pop().toLowerCase();
        const archiveExtensions = ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'lz4', 'zst'];
        const videoExtensions = ['mp4', 'avi', 'mov', 'mkv', 'webm', 'flv', 'wmv', '3gp', 'asf'];
        
        if (archiveExtensions.includes(extension)) {
            return 'archive';
        } else if (videoExtensions.includes(extension)) {
            return 'video';
        } else {
            return 'other';
        }
    }

    updateFileList() {
        const fileList = document.getElementById('fileList');
        fileList.innerHTML = '';
        
        if (this.files.length === 0) {
            fileList.innerHTML = '<p class="no-files">暂无文件</p>';
            return;
        }
        
        this.files.forEach(fileObj => {
            const fileItem = this.createFileItem(fileObj);
            fileList.appendChild(fileItem);
        });
    }

    createFileItem(fileObj) {
        const item = document.createElement('div');
        item.className = `file-item ${fileObj.status}`;
        item.dataset.fileId = fileObj.id;
        
        const icon = this.getFileIcon(fileObj.type);
        const size = this.formatFileSize(fileObj.size);
        
        item.innerHTML = `
            <img src="${icon}" alt="${fileObj.type}" class="file-icon ${fileObj.type}">
            <div class="file-info">
                <div class="file-name">${fileObj.name}</div>
                <div class="file-size">${size}</div>
                ${fileObj.status === 'processing' ? '<div class="file-progress"><div class="file-progress-bar" style="width: ' + fileObj.progress + '%"></div></div>' : ''}
            </div>
            <div class="file-status ${fileObj.status}">${this.getStatusText(fileObj.status)}</div>
            <div class="file-actions">
                ${fileObj.status === 'completed' ? '<button class="file-action-btn download" onclick="app.downloadSingleFile(\'' + fileObj.id + '\')"><img src="images/icon-download.svg" alt="下载"></button>' : ''}
                <button class="file-action-btn remove" onclick="app.removeFile(\'' + fileObj.id + '\')"><img src="images/icon-remove.svg" alt="删除"></button>
            </div>
        `;
        
        return item;
    }

    getFileIcon(type) {
        const icons = {
            archive: 'images/icon-archive.svg',
            video: 'images/icon-video.svg',
            other: 'images/icon-file.svg'
        };
        return icons[type] || icons.other;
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

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    updateButtons() {
        const processBtn = document.getElementById('processBtn');
        const clearBtn = document.getElementById('clearBtn');
        
        processBtn.disabled = this.files.length === 0 || this.isProcessing;
        clearBtn.disabled = this.files.length === 0;
    }

    async processFiles() {
        if (this.files.length === 0 || this.isProcessing) return;
        
        this.isProcessing = true;
        this.updateButtons();
        this.ui.showLoading(true);
        
        try {
            for (let i = 0; i < this.files.length; i++) {
                const fileObj = this.files[i];
                fileObj.status = 'processing';
                fileObj.progress = 0;
                this.updateFileItem(fileObj);
                
                // 模拟处理进度
                for (let progress = 0; progress <= 100; progress += 10) {
                    fileObj.progress = progress;
                    this.updateFileItem(fileObj);
                    await this.delay(100);
                }
                
                // 实际处理文件
                const disguisedFile = await this.processor.disguiseFile(fileObj.file);
                fileObj.disguisedFile = disguisedFile;
                fileObj.status = 'completed';
                fileObj.progress = 100;
                this.updateFileItem(fileObj);
            }
            
            this.ui.showLoading(false);
            this.ui.showSuccessModal();
            this.isProcessing = false;
            this.updateButtons();
            
        } catch (error) {
            console.error('处理文件时出错:', error);
            this.ui.showLoading(false);
            this.ui.showNotification('处理文件时出错，请重试', 'error');
            this.isProcessing = false;
            this.updateButtons();
        }
    }

    updateFileItem(fileObj) {
        const item = document.querySelector(`[data-file-id="${fileObj.id}"]`);
        if (item) {
            const statusElement = item.querySelector('.file-status');
            const progressBar = item.querySelector('.file-progress-bar');
            
            statusElement.textContent = this.getStatusText(fileObj.status);
            statusElement.className = `file-status ${fileObj.status}`;
            
            if (progressBar) {
                progressBar.style.width = fileObj.progress + '%';
            }
            
            // 更新操作按钮
            const actions = item.querySelector('.file-actions');
            if (fileObj.status === 'completed') {
                actions.innerHTML = `
                    <button class="file-action-btn download" onclick="app.downloadSingleFile('${fileObj.id}')">
                        <img src="images/icon-download.svg" alt="下载">
                    </button>
                    <button class="file-action-btn remove" onclick="app.removeFile('${fileObj.id}')">
                        <img src="images/icon-remove.svg" alt="删除">
                    </button>
                `;
            }
        }
    }

    removeFile(fileId) {
        this.files = this.files.filter(f => f.id !== fileId);
        this.updateFileList();
        this.updateButtons();
    }

    clearFiles() {
        this.files = [];
        this.updateFileList();
        this.updateButtons();
        this.ui.showNotification('已清除所有文件', 'info');
    }

    downloadSingleFile(fileId) {
        const fileObj = this.files.find(f => f.id === fileId);
        if (fileObj && fileObj.disguisedFile) {
            this.downloadFile(fileObj.disguisedFile, fileObj.name);
        }
    }

    downloadFiles() {
        const completedFiles = this.files.filter(f => f.status === 'completed' && f.disguisedFile);
        
        if (completedFiles.length === 0) {
            this.ui.showNotification('没有可下载的文件', 'warning');
            return;
        }
        
        if (completedFiles.length === 1) {
            this.downloadSingleFile(completedFiles[0].id);
        } else {
            // 批量下载
            completedFiles.forEach(fileObj => {
                setTimeout(() => {
                    this.downloadFile(fileObj.disguisedFile, fileObj.name);
                }, 100);
            });
        }
        
        this.closeModal();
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

    closeModal() {
        document.getElementById('successModal').classList.remove('show');
    }

    handleKeyboard(event) {
        // Ctrl+Enter 开始处理
        if (event.ctrlKey && event.key === 'Enter') {
            this.processFiles();
        }
        
        // Escape 关闭模态框
        if (event.key === 'Escape') {
            this.closeModal();
        }
        
        // Delete 清除文件
        if (event.key === 'Delete' && this.files.length > 0) {
            this.clearFiles();
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// 初始化应用程序
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new FileDisguiseApp();
});
