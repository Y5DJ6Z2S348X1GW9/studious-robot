// 高级功能模块
class AdvancedFeatures {
    constructor() {
        this.settings = this.loadSettings();
        this.history = this.loadHistory();
        this.templates = this.loadTemplates();
        this.init();
    }

    init() {
        this.setupKeyboardShortcuts();
        this.setupDragAndDrop();
        this.setupFilePreview();
        this.setupBatchOperations();
        this.setupHistoryManagement();
    }

    // 设置管理
    loadSettings() {
        const defaultSettings = {
            theme: 'light',
            language: 'zh-CN',
            autoProcess: false,
            maxFileSize: Infinity, // 不限制文件大小
            compressionLevel: 6,
            imageQuality: 0.9,
            showNotifications: true,
            enableSound: false,
            saveHistory: true,
            maxHistoryItems: 100
        };
        
        return utils.storage.get('app_settings') || defaultSettings;
    }

    saveSettings() {
        utils.storage.set('app_settings', this.settings);
    }

    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        this.applySettings();
    }

    applySettings() {
        // 应用主题
        document.body.className = `theme-${this.settings.theme}`;
        
        // 应用语言
        this.updateLanguage(this.settings.language);
        
        // 应用其他设置
        if (!this.settings.showNotifications) {
            document.getElementById('notification-container').style.display = 'none';
        }
    }

    // 历史记录管理
    loadHistory() {
        return utils.storage.get('file_history') || [];
    }

    saveHistory() {
        if (this.settings.saveHistory) {
            // 限制历史记录数量
            if (this.history.length > this.settings.maxHistoryItems) {
                this.history = this.history.slice(-this.settings.maxHistoryItems);
            }
            utils.storage.set('file_history', this.history);
        }
    }

    addToHistory(fileInfo) {
        const historyItem = {
            id: utils.generateId(),
            timestamp: Date.now(),
            originalName: fileInfo.name,
            originalSize: fileInfo.size,
            originalType: fileInfo.type,
            disguisedName: fileInfo.disguisedName,
            status: fileInfo.status,
            processingTime: fileInfo.processingTime
        };
        
        this.history.unshift(historyItem);
        this.saveHistory();
    }

    clearHistory() {
        this.history = [];
        this.saveHistory();
        ui.showNotification('历史记录已清除', 'success');
    }

    // 模板管理
    loadTemplates() {
        const defaultTemplates = {
            archive: {
                name: '压缩包模板',
                backgroundColor: '#667eea',
                textColor: '#ffffff',
                icon: 'archive',
                pattern: 'gradient'
            },
            video: {
                name: '视频模板',
                backgroundColor: '#ff6b6b',
                textColor: '#ffffff',
                icon: 'video',
                pattern: 'radial'
            },
            custom: {
                name: '自定义模板',
                backgroundColor: '#2ecc71',
                textColor: '#ffffff',
                icon: 'file',
                pattern: 'solid'
            }
        };
        
        return utils.storage.get('image_templates') || defaultTemplates;
    }

    saveTemplates() {
        utils.storage.set('image_templates', this.templates);
    }

    createCustomTemplate(name, config) {
        const template = {
            name: name,
            backgroundColor: config.backgroundColor || '#667eea',
            textColor: config.textColor || '#ffffff',
            icon: config.icon || 'file',
            pattern: config.pattern || 'gradient',
            customIcon: config.customIcon || null
        };
        
        this.templates[name.toLowerCase()] = template;
        this.saveTemplates();
        ui.showNotification(`模板 "${name}" 已创建`, 'success');
    }

    // 键盘快捷键
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+O 打开文件
            if (e.ctrlKey && e.key === 'o') {
                e.preventDefault();
                document.getElementById('fileInput').click();
            }
            
            // Ctrl+S 保存设置
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.showSettingsModal();
            }
            
            // Ctrl+H 显示历史
            if (e.ctrlKey && e.key === 'h') {
                e.preventDefault();
                this.showHistoryModal();
            }
            
            // Ctrl+T 显示模板
            if (e.ctrlKey && e.key === 't') {
                e.preventDefault();
                this.showTemplatesModal();
            }
            
            // F1 显示帮助
            if (e.key === 'F1') {
                e.preventDefault();
                this.showHelpModal();
            }
            
            // Ctrl+Shift+C 清除所有
            if (e.ctrlKey && e.shiftKey && e.key === 'C') {
                e.preventDefault();
                this.clearAllData();
            }
        });
    }

    // 拖拽功能增强
    setupDragAndDrop() {
        const uploadArea = document.getElementById('uploadArea');
        
        // 添加拖拽提示
        uploadArea.addEventListener('dragenter', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
            this.showDragHint();
        });
        
        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            this.hideDragHint();
        });
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            this.hideDragHint();
            
            const files = Array.from(e.dataTransfer.files);
            this.handleDroppedFiles(files);
        });
    }

    showDragHint() {
        const hint = document.createElement('div');
        hint.id = 'drag-hint';
        hint.innerHTML = `
            <div class="drag-hint-content">
                <h3>拖拽文件到此处</h3>
                <p>支持压缩包和视频文件</p>
                <div class="drag-hint-icons">
                    <img src="images/icon-archive.svg" alt="压缩包">
                    <img src="images/icon-video.svg" alt="视频">
                </div>
            </div>
        `;
        
        hint.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(102, 126, 234, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            color: white;
            font-size: 1.2rem;
        `;
        
        document.body.appendChild(hint);
    }

    hideDragHint() {
        const hint = document.getElementById('drag-hint');
        if (hint) {
            hint.remove();
        }
    }

    handleDroppedFiles(files) {
        const validFiles = files.filter(file => this.validateFile(file));
        
        if (validFiles.length === 0) {
            ui.showNotification('请选择有效的压缩包或视频文件', 'error');
            return;
        }
        
        // 添加到文件列表
        validFiles.forEach(file => {
            app.addFiles([file]);
        });
        
        ui.showNotification(`已添加 ${validFiles.length} 个文件`, 'success');
    }

    // 文件预览功能
    setupFilePreview() {
        // 为文件列表项添加预览功能
        document.addEventListener('click', (e) => {
            if (e.target.closest('.file-item')) {
                const fileItem = e.target.closest('.file-item');
                const fileId = fileItem.dataset.fileId;
                const fileObj = app.files.find(f => f.id === fileId);
                
                if (fileObj && e.target.closest('.file-info')) {
                    this.showFilePreview(fileObj);
                }
            }
        });
    }

    showFilePreview(fileObj) {
        const preview = document.createElement('div');
        preview.className = 'file-preview-modal';
        preview.innerHTML = `
            <div class="preview-content">
                <div class="preview-header">
                    <h3>文件预览</h3>
                    <button class="close-btn" onclick="this.closest('.file-preview-modal').remove()">×</button>
                </div>
                <div class="preview-body">
                    <div class="file-icon-large">
                        <img src="${app.getFileIcon(fileObj.type)}" alt="${fileObj.type}">
                    </div>
                    <div class="file-details">
                        <h4>${fileObj.name}</h4>
                        <p><strong>大小:</strong> ${utils.formatFileSize(fileObj.size)}</p>
                        <p><strong>类型:</strong> ${fileObj.type}</p>
                        <p><strong>状态:</strong> ${app.getStatusText(fileObj.status)}</p>
                        <p><strong>上传时间:</strong> ${utils.formatTime(fileObj.timestamp)}</p>
                    </div>
                </div>
                <div class="preview-actions">
                    <button class="btn btn-primary" onclick="app.downloadSingleFile('${fileObj.id}')">下载</button>
                    <button class="btn btn-secondary" onclick="app.removeFile('${fileObj.id}'); this.closest('.file-preview-modal').remove()">删除</button>
                </div>
            </div>
        `;
        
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
        
        document.body.appendChild(preview);
    }

    // 批量操作
    setupBatchOperations() {
        // 添加批量操作按钮
        const actionButtons = document.querySelector('.action-buttons');
        if (actionButtons) {
            const batchBtn = document.createElement('button');
            batchBtn.className = 'btn btn-info';
            batchBtn.innerHTML = '<img src="images/icon-batch.svg" alt="批量">批量操作';
            batchBtn.onclick = () => this.showBatchOperationsModal();
            actionButtons.appendChild(batchBtn);
        }
    }

    showBatchOperationsModal() {
        const modal = document.createElement('div');
        modal.className = 'batch-operations-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>批量操作</h3>
                    <button class="close-btn" onclick="this.closest('.batch-operations-modal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="batch-options">
                        <button class="batch-btn" onclick="advanced.selectAllFiles()">全选文件</button>
                        <button class="batch-btn" onclick="advanced.deselectAllFiles()">取消全选</button>
                        <button class="batch-btn" onclick="advanced.downloadSelectedFiles()">下载选中</button>
                        <button class="batch-btn" onclick="advanced.removeSelectedFiles()">删除选中</button>
                        <button class="batch-btn" onclick="advanced.retryFailedFiles()">重试失败</button>
                    </div>
                    <div class="file-selection">
                        <h4>文件选择</h4>
                        <div class="file-checkboxes" id="fileCheckboxes">
                            ${app.files.map(file => `
                                <label class="file-checkbox-item">
                                    <input type="checkbox" class="file-checkbox" value="${file.id}">
                                    <span>${file.name}</span>
                                    <span class="file-status">${app.getStatusText(file.status)}</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.cssText = `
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
        
        document.body.appendChild(modal);
    }

    selectAllFiles() {
        const checkboxes = document.querySelectorAll('.file-checkbox');
        checkboxes.forEach(checkbox => checkbox.checked = true);
    }

    deselectAllFiles() {
        const checkboxes = document.querySelectorAll('.file-checkbox');
        checkboxes.forEach(checkbox => checkbox.checked = false);
    }

    downloadSelectedFiles() {
        const checkedBoxes = document.querySelectorAll('.file-checkbox:checked');
        const selectedFiles = Array.from(checkedBoxes).map(checkbox => {
            const fileId = checkbox.value;
            return app.files.find(f => f.id === fileId);
        }).filter(f => f && f.status === 'completed');
        
        if (selectedFiles.length === 0) {
            ui.showNotification('没有可下载的文件', 'warning');
            return;
        }
        
        selectedFiles.forEach(file => {
            app.downloadSingleFile(file.id);
        });
        
        ui.showNotification(`已开始下载 ${selectedFiles.length} 个文件`, 'success');
    }

    removeSelectedFiles() {
        const checkedBoxes = document.querySelectorAll('.file-checkbox:checked');
        const selectedFiles = Array.from(checkedBoxes).map(checkbox => {
            const fileId = checkbox.value;
            return app.files.find(f => f.id === fileId);
        }).filter(f => f);
        
        if (selectedFiles.length === 0) {
            ui.showNotification('请选择要删除的文件', 'warning');
            return;
        }
        
        selectedFiles.forEach(file => {
            app.removeFile(file.id);
        });
        
        ui.showNotification(`已删除 ${selectedFiles.length} 个文件`, 'success');
    }

    retryFailedFiles() {
        const failedFiles = app.files.filter(f => f.status === 'error');
        
        if (failedFiles.length === 0) {
            ui.showNotification('没有失败的文件需要重试', 'info');
            return;
        }
        
        failedFiles.forEach(file => {
            file.status = 'pending';
            file.progress = 0;
            app.updateFileItem(file);
        });
        
        app.processFiles();
        ui.showNotification(`已重试 ${failedFiles.length} 个失败的文件`, 'success');
    }

    // 设置模态框
    showSettingsModal() {
        const modal = document.createElement('div');
        modal.className = 'settings-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>设置</h3>
                    <button class="close-btn" onclick="this.closest('.settings-modal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="setting-group">
                        <h4>外观设置</h4>
                        <label>
                            <span>主题:</span>
                            <select id="themeSelect">
                                <option value="light" ${this.settings.theme === 'light' ? 'selected' : ''}>浅色</option>
                                <option value="dark" ${this.settings.theme === 'dark' ? 'selected' : ''}>深色</option>
                            </select>
                        </label>
                        <label>
                            <span>语言:</span>
                            <select id="languageSelect">
                                <option value="zh-CN" ${this.settings.language === 'zh-CN' ? 'selected' : ''}>中文</option>
                                <option value="en-US" ${this.settings.language === 'en-US' ? 'selected' : ''}>English</option>
                            </select>
                        </label>
                    </div>
                    <div class="setting-group">
                        <h4>处理设置</h4>
                        <label>
                            <span>自动处理:</span>
                            <input type="checkbox" id="autoProcess" ${this.settings.autoProcess ? 'checked' : ''}>
                        </label>
                        <label>
                            <span>压缩级别:</span>
                            <input type="range" id="compressionLevel" min="1" max="9" value="${this.settings.compressionLevel}">
                            <span id="compressionValue">${this.settings.compressionLevel}</span>
                        </label>
                        <label>
                            <span>图片质量:</span>
                            <input type="range" id="imageQuality" min="0.1" max="1" step="0.1" value="${this.settings.imageQuality}">
                            <span id="qualityValue">${this.settings.imageQuality}</span>
                        </label>
                    </div>
                    <div class="setting-group">
                        <h4>通知设置</h4>
                        <label>
                            <span>显示通知:</span>
                            <input type="checkbox" id="showNotifications" ${this.settings.showNotifications ? 'checked' : ''}>
                        </label>
                        <label>
                            <span>启用声音:</span>
                            <input type="checkbox" id="enableSound" ${this.settings.enableSound ? 'checked' : ''}>
                        </label>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="advanced.saveSettingsFromModal()">保存设置</button>
                    <button class="btn btn-secondary" onclick="this.closest('.settings-modal').remove()">取消</button>
                </div>
            </div>
        `;
        
        modal.style.cssText = `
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
        
        document.body.appendChild(modal);
        
        // 添加事件监听器
        document.getElementById('compressionLevel').addEventListener('input', (e) => {
            document.getElementById('compressionValue').textContent = e.target.value;
        });
        
        document.getElementById('imageQuality').addEventListener('input', (e) => {
            document.getElementById('qualityValue').textContent = e.target.value;
        });
    }

    saveSettingsFromModal() {
        this.settings.theme = document.getElementById('themeSelect').value;
        this.settings.language = document.getElementById('languageSelect').value;
        this.settings.autoProcess = document.getElementById('autoProcess').checked;
        this.settings.compressionLevel = parseInt(document.getElementById('compressionLevel').value);
        this.settings.imageQuality = parseFloat(document.getElementById('imageQuality').value);
        this.settings.showNotifications = document.getElementById('showNotifications').checked;
        this.settings.enableSound = document.getElementById('enableSound').checked;
        
        this.saveSettings();
        this.applySettings();
        
        document.querySelector('.settings-modal').remove();
        ui.showNotification('设置已保存', 'success');
    }

    // 历史记录模态框
    showHistoryModal() {
        const modal = document.createElement('div');
        modal.className = 'history-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>处理历史</h3>
                    <button class="close-btn" onclick="this.closest('.history-modal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="history-controls">
                        <button class="btn btn-danger" onclick="advanced.clearHistory()">清除历史</button>
                        <button class="btn btn-info" onclick="advanced.exportHistory()">导出历史</button>
                    </div>
                    <div class="history-list">
                        ${this.history.length === 0 ? '<p class="no-history">暂无历史记录</p>' : 
                          this.history.map(item => `
                            <div class="history-item">
                                <div class="history-icon">
                                    <img src="images/icon-${item.originalType}.svg" alt="${item.originalType}">
                                </div>
                                <div class="history-info">
                                    <h4>${item.originalName}</h4>
                                    <p>${utils.formatFileSize(item.originalSize)} • ${utils.formatTime(item.timestamp)}</p>
                                    <span class="history-status ${item.status}">${item.status}</span>
                                </div>
                                <div class="history-actions">
                                    <button class="btn btn-sm" onclick="advanced.redoFromHistory('${item.id}')">重新处理</button>
                                </div>
                            </div>
                          `).join('')}
                    </div>
                </div>
            </div>
        `;
        
        modal.style.cssText = `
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
        
        document.body.appendChild(modal);
    }

    // 模板模态框
    showTemplatesModal() {
        const modal = document.createElement('div');
        modal.className = 'templates-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>图片模板</h3>
                    <button class="close-btn" onclick="this.closest('.templates-modal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="templates-grid">
                        ${Object.entries(this.templates).map(([key, template]) => `
                            <div class="template-card" data-template="${key}">
                                <div class="template-preview" style="background: ${template.backgroundColor}">
                                    <img src="images/icon-${template.icon}.svg" alt="${template.icon}">
                                </div>
                                <h4>${template.name}</h4>
                                <button class="btn btn-sm" onclick="advanced.applyTemplate('${key}')">应用</button>
                            </div>
                        `).join('')}
                    </div>
                    <div class="template-actions">
                        <button class="btn btn-primary" onclick="advanced.createCustomTemplateModal()">创建自定义模板</button>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.cssText = `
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
        
        document.body.appendChild(modal);
    }

    // 帮助模态框
    showHelpModal() {
        const modal = document.createElement('div');
        modal.className = 'help-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>帮助与快捷键</h3>
                    <button class="close-btn" onclick="this.closest('.help-modal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="help-section">
                        <h4>快捷键</h4>
                        <ul>
                            <li><kbd>Ctrl</kbd> + <kbd>O</kbd> - 打开文件</li>
                            <li><kbd>Ctrl</kbd> + <kbd>Enter</kbd> - 开始处理</li>
                            <li><kbd>Ctrl</kbd> + <kbd>S</kbd> - 打开设置</li>
                            <li><kbd>Ctrl</kbd> + <kbd>H</kbd> - 查看历史</li>
                            <li><kbd>Ctrl</kbd> + <kbd>T</kbd> - 选择模板</li>
                            <li><kbd>F1</kbd> - 显示帮助</li>
                            <li><kbd>Escape</kbd> - 关闭模态框</li>
                        </ul>
                    </div>
                    <div class="help-section">
                        <h4>支持的文件格式</h4>
                        <div class="format-list">
                            <div class="format-group">
                                <h5>压缩包格式</h5>
                                <p>ZIP, RAR, 7Z, TAR, GZ, BZ2, XZ, LZ4, ZST</p>
                            </div>
                            <div class="format-group">
                                <h5>视频格式</h5>
                                <p>MP4, AVI, MOV, MKV, WEBM, FLV, WMV, 3GP, ASF</p>
                            </div>
                        </div>
                    </div>
                    <div class="help-section">
                        <h4>使用说明</h4>
                        <ol>
                            <li>选择或拖拽文件到上传区域</li>
                            <li>点击"开始伪装"按钮</li>
                            <li>等待处理完成</li>
                            <li>下载伪装后的图片文件</li>
                            <li>将文件后缀改回原格式即可正常使用</li>
                        </ol>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.cssText = `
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
        
        document.body.appendChild(modal);
    }

    // 清除所有数据
    clearAllData() {
        const confirmed = confirm('确定要清除所有数据吗？这将删除所有文件、历史记录和设置。');
        if (confirmed) {
            app.clearFiles();
            this.clearHistory();
            utils.storage.clear();
            ui.showNotification('所有数据已清除', 'success');
        }
    }

    // 导出历史记录
    exportHistory() {
        const data = {
            exportTime: new Date().toISOString(),
            totalItems: this.history.length,
            history: this.history
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `file_disguise_history_${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        ui.showNotification('历史记录已导出', 'success');
    }

    // 从历史记录重新处理
    redoFromHistory(historyId) {
        const historyItem = this.history.find(item => item.id === historyId);
        if (historyItem) {
            // 这里可以实现重新处理逻辑
            ui.showNotification('重新处理功能开发中', 'info');
        }
    }

    // 应用模板
    applyTemplate(templateKey) {
        const template = this.templates[templateKey];
        if (template) {
            // 更新处理器设置
            if (window.processor) {
                processor.setTemplate(template);
            }
            ui.showNotification(`已应用模板: ${template.name}`, 'success');
        }
    }

    // 创建自定义模板模态框
    createCustomTemplateModal() {
        const modal = document.createElement('div');
        modal.className = 'create-template-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>创建自定义模板</h3>
                    <button class="close-btn" onclick="this.closest('.create-template-modal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <form id="templateForm">
                        <label>
                            <span>模板名称:</span>
                            <input type="text" id="templateName" required>
                        </label>
                        <label>
                            <span>背景颜色:</span>
                            <input type="color" id="backgroundColor" value="#667eea">
                        </label>
                        <label>
                            <span>文字颜色:</span>
                            <input type="color" id="textColor" value="#ffffff">
                        </label>
                        <label>
                            <span>图标类型:</span>
                            <select id="iconType">
                                <option value="archive">压缩包</option>
                                <option value="video">视频</option>
                                <option value="image">图片</option>
                                <option value="file">文件</option>
                            </select>
                        </label>
                        <label>
                            <span>背景模式:</span>
                            <select id="patternType">
                                <option value="gradient">渐变</option>
                                <option value="solid">纯色</option>
                                <option value="radial">径向</option>
                            </select>
                        </label>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="advanced.saveCustomTemplate()">创建模板</button>
                    <button class="btn btn-secondary" onclick="this.closest('.create-template-modal').remove()">取消</button>
                </div>
            </div>
        `;
        
        modal.style.cssText = `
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
        
        document.body.appendChild(modal);
    }

    saveCustomTemplate() {
        const name = document.getElementById('templateName').value;
        const backgroundColor = document.getElementById('backgroundColor').value;
        const textColor = document.getElementById('textColor').value;
        const icon = document.getElementById('iconType').value;
        const pattern = document.getElementById('patternType').value;
        
        if (!name) {
            ui.showNotification('请输入模板名称', 'error');
            return;
        }
        
        const config = {
            backgroundColor,
            textColor,
            icon,
            pattern
        };
        
        this.createCustomTemplate(name, config);
        document.querySelector('.create-template-modal').remove();
    }

    // 更新语言
    updateLanguage(language) {
        // 这里可以实现多语言支持
        console.log('Language updated to:', language);
    }

    // 验证文件
    validateFile(file) {
        // 不限制文件大小 - 支持任意大小的文件
        
        const validTypes = [
            'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'lz4', 'zst',
            'mp4', 'avi', 'mov', 'mkv', 'webm', 'flv', 'wmv', '3gp', 'asf'
        ];
        
        const extension = file.name.split('.').pop().toLowerCase();
        if (!validTypes.includes(extension)) {
            ui.showNotification(`不支持的文件格式: ${extension}`, 'error');
            return false;
        }
        
        return true;
    }
}

// 创建全局高级功能实例
window.advanced = new AdvancedFeatures();
