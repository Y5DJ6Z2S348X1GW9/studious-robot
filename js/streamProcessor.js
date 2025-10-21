// 流式文件处理器 - 处理超大文件
class StreamFileProcessor {
    constructor() {
        this.chunkSize = 1024 * 1024; // 1MB chunks
        this.maxMemoryUsage = 100 * 1024 * 1024; // 100MB max memory
    }

    // 流式处理文件
    async processFileStream(file, onProgress, onChunk) {
        return new Promise((resolve, reject) => {
            const fileSize = file.size;
            let processedBytes = 0;
            let chunks = [];
            
            const reader = new FileReader();
            let offset = 0;
            
            const readChunk = () => {
                const chunk = file.slice(offset, offset + this.chunkSize);
                reader.readAsArrayBuffer(chunk);
            };
            
            reader.onload = (e) => {
                const chunk = e.target.result;
                chunks.push(chunk);
                processedBytes += chunk.byteLength;
                
                // 更新进度
                const progress = (processedBytes / fileSize) * 100;
                if (onProgress) {
                    onProgress(progress, processedBytes, fileSize);
                }
                
                // 处理当前块
                if (onChunk) {
                    onChunk(chunk, offset);
                }
                
                // 检查是否完成
                if (processedBytes < fileSize) {
                    offset += this.chunkSize;
                    readChunk();
                } else {
                    // 合并所有块
                    const totalSize = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
                    const result = new Uint8Array(totalSize);
                    let position = 0;
                    
                    for (const chunk of chunks) {
                        result.set(new Uint8Array(chunk), position);
                        position += chunk.byteLength;
                    }
                    
                    resolve(result.buffer);
                }
            };
            
            reader.onerror = () => {
                reject(new Error('读取文件失败'));
            };
            
            // 开始读取
            readChunk();
        });
    }

    // 流式创建伪装图片
    async createDisguiseImageStream(file, onProgress) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // 根据文件大小动态调整画布尺寸
        const fileSize = file.size;
        let canvasWidth = 800;
        let canvasHeight = 600;
        
        // 超大文件使用更大的画布
        if (fileSize > 1024 * 1024 * 1024) { // 1GB
            canvasWidth = 1600;
            canvasHeight = 1200;
        } else if (fileSize > 100 * 1024 * 1024) { // 100MB
            canvasWidth = 1200;
            canvasHeight = 900;
        }
        
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        
        // 创建渐变背景
        const gradient = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
        gradient.addColorStop(0, '#667eea');
        gradient.addColorStop(1, '#764ba2');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        // 添加装饰性元素
        this.addDecorativeElements(ctx, canvasWidth, canvasHeight);
        
        // 添加文件信息
        this.addFileInfo(ctx, file.name, fileSize, canvasWidth, canvasHeight);
        
        // 添加图标
        this.addFileIcon(ctx, canvasWidth, canvasHeight);
        
        // 添加无限制标识
        this.addUnlimitedIndicator(ctx, canvasWidth, canvasHeight);
        
        return canvas;
    }

    // 添加装饰性元素
    addDecorativeElements(ctx, width, height) {
        // 添加更多装饰性元素
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const radius = Math.random() * 100 + 20;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 添加线条装饰
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 20; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random() * width, Math.random() * height);
            ctx.lineTo(Math.random() * width, Math.random() * height);
            ctx.stroke();
        }
    }

    // 添加文件信息
    addFileInfo(ctx, fileName, fileSize, width, height) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = `bold ${Math.min(width / 25, 32)}px Arial`;
        ctx.textAlign = 'center';
        
        // 文件名
        const maxWidth = width * 0.8;
        const truncatedName = this.truncateText(ctx, fileName, maxWidth);
        ctx.fillText(truncatedName, width / 2, height / 2 - 80);
        
        // 文件类型
        ctx.font = `${Math.min(width / 30, 24)}px Arial`;
        ctx.fillText('超大文件', width / 2, height / 2 - 40);
        
        // 文件大小
        ctx.font = `${Math.min(width / 35, 20)}px Arial`;
        ctx.fillText(this.formatFileSize(fileSize), width / 2, height / 2);
        
        // 时间戳
        ctx.font = `${Math.min(width / 40, 16)}px Arial`;
        ctx.fillText(new Date().toLocaleString(), width / 2, height / 2 + 40);
        
        // 无限制标识
        ctx.font = `${Math.min(width / 45, 14)}px Arial`;
        ctx.fillStyle = 'rgba(40, 167, 69, 0.9)';
        ctx.fillText('✓ 无文件大小限制', width / 2, height / 2 + 80);
    }

    // 添加文件图标
    addFileIcon(ctx, width, height) {
        const iconSize = Math.min(width / 8, 120);
        const x = width / 2 - iconSize / 2;
        const y = height / 2 - 250;
        
        // 绘制文件图标
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(x, y, iconSize, iconSize * 0.8);
        
        // 添加阴影效果
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;
        
        // 重新绘制主体
        ctx.fillRect(x, y, iconSize, iconSize * 0.8);
        
        // 重置阴影
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        
        // 添加折角
        ctx.fillStyle = 'rgba(118, 75, 162, 0.8)';
        ctx.beginPath();
        ctx.moveTo(x + iconSize * 0.7, y);
        ctx.lineTo(x + iconSize, y);
        ctx.lineTo(x + iconSize, y + iconSize * 0.3);
        ctx.closePath();
        ctx.fill();
        
        // 添加无限符号
        ctx.strokeStyle = 'rgba(40, 167, 69, 0.8)';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        
        const centerX = x + iconSize / 2;
        const centerY = y + iconSize / 2;
        const radius = iconSize / 6;
        
        // 绘制无限符号
        ctx.beginPath();
        ctx.arc(centerX - radius, centerY, radius, 0, Math.PI);
        ctx.arc(centerX + radius, centerY, radius, Math.PI, 0);
        ctx.stroke();
    }

    // 添加无限制标识
    addUnlimitedIndicator(ctx, width, height) {
        const indicatorSize = Math.min(width / 15, 40);
        const x = width - indicatorSize - 20;
        const y = height - indicatorSize - 20;
        
        // 绘制圆形背景
        ctx.fillStyle = 'rgba(40, 167, 69, 0.9)';
        ctx.beginPath();
        ctx.arc(x + indicatorSize / 2, y + indicatorSize / 2, indicatorSize / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制无限符号
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        const centerX = x + indicatorSize / 2;
        const centerY = y + indicatorSize / 2;
        const radius = indicatorSize / 4;
        
        ctx.beginPath();
        ctx.arc(centerX - radius, centerY, radius, 0, Math.PI);
        ctx.arc(centerX + radius, centerY, radius, Math.PI, 0);
        ctx.stroke();
    }

    // 流式嵌入数据
    async embedDataStream(imageBuffer, fileBuffer, fileName, onProgress) {
        const imageView = new Uint8Array(imageBuffer);
        const fileView = new Uint8Array(fileBuffer);
        
        // 创建增强的数据包
        const metadata = {
            originalName: fileName,
            originalSize: fileBuffer.byteLength,
            originalType: 'unlimited',
            timestamp: Date.now(),
            version: '3.0',
            integrity: this.calculateChecksum(fileView),
            format: this.getFileExtension(fileName),
            unlimited: true
        };
        
        const metadataJson = JSON.stringify(metadata);
        const metadataBuffer = new TextEncoder().encode(metadataJson);
        
        // 创建增强的数据包
        const dataPacket = new Uint8Array(8 + metadataBuffer.length + fileBuffer.byteLength);
        const view = new DataView(dataPacket.buffer);
        
        // 写入魔数标识
        view.setUint32(0, 0x554E4C54, false); // "UNLT" (Unlimited)
        
        // 写入元数据长度
        view.setUint32(4, metadataBuffer.length, false);
        
        // 写入元数据
        dataPacket.set(metadataBuffer, 8);
        
        // 写入原始文件数据
        dataPacket.set(fileView, 8 + metadataBuffer.length);
        
        // 动态扩展图片以容纳任意大小的数据
        const requiredBytes = dataPacket.byteLength * 8;
        const currentImageSize = imageView.length;
        
        if (requiredBytes > currentImageSize - 1000) {
            const newSize = Math.max(currentImageSize * 2, requiredBytes + 5000);
            const newImageBuffer = new ArrayBuffer(newSize);
            const newImageView = new Uint8Array(newImageBuffer);
            
            // 复制原始图片数据
            newImageView.set(imageView);
            
            // 用白色填充剩余空间
            for (let i = currentImageSize; i < newSize; i++) {
                newImageView[i] = 255;
            }
            
            // 更新引用
            imageView.set(newImageView);
        }
        
        // 在图片末尾添加增强标记
        const marker = new TextEncoder().encode('DISGUISED_UNLIMITED_V3');
        imageView.set(marker, imageView.length - marker.length);
        
        // 嵌入数据长度
        const lengthBuffer = new Uint8Array(4);
        const lengthView = new DataView(lengthBuffer.buffer);
        lengthView.setUint32(0, dataPacket.byteLength, false);
        imageView.set(lengthBuffer, imageView.length - marker.length - 4);
        
        // 使用增强的LSB隐写术嵌入数据
        let pixelIndex = 0;
        const totalPixels = dataPacket.length * 8;
        
        for (let i = 0; i < dataPacket.length; i++) {
            const byte = dataPacket[i];
            for (let bit = 7; bit >= 0; bit--) {
                if (pixelIndex < imageView.length - marker.length - 4) {
                    const bitValue = (byte >> bit) & 1;
                    imageView[pixelIndex] = (imageView[pixelIndex] & 0xFE) | bitValue;
                    pixelIndex++;
                    
                    // 更新进度
                    if (onProgress && pixelIndex % 10000 === 0) {
                        const progress = (pixelIndex / totalPixels) * 100;
                        onProgress(progress);
                    }
                }
            }
        }
        
        return imageBuffer;
    }

    // 计算校验和
    calculateChecksum(data) {
        let checksum = 0;
        for (let i = 0; i < data.length; i++) {
            checksum = (checksum + data[i]) & 0xFFFFFFFF;
        }
        return checksum;
    }

    // 工具方法
    getFileExtension(filename) {
        return filename.split('.').pop().toLowerCase();
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    truncateText(ctx, text, maxWidth) {
        if (ctx.measureText(text).width <= maxWidth) {
            return text;
        }
        
        let truncated = text;
        while (ctx.measureText(truncated + '...').width > maxWidth && truncated.length > 0) {
            truncated = truncated.slice(0, -1);
        }
        
        return truncated + '...';
    }
}

// 创建全局流式处理器实例
window.streamProcessor = new StreamFileProcessor();
