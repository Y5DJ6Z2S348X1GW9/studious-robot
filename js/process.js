// 文件处理器 - 核心伪装功能
class FileProcessor {
    constructor() {
        this.imageGenerator = new ImageGenerator();
        this.compressionLevel = 6; // PNG压缩级别
    }

    // 主要伪装方法
    async disguiseFile(originalFile) {
        try {
            // 检查文件大小，使用不同的处理策略
            if (originalFile.size > 100 * 1024 * 1024) { // 100MB以上使用流式处理
                return await this.disguiseFileStream(originalFile);
            } else {
                return await this.disguiseFileStandard(originalFile);
            }
        } catch (error) {
            console.error('文件伪装失败:', error);
            throw new Error('文件伪装失败: ' + error.message);
        }
    }

    // 标准文件伪装方法
    async disguiseFileStandard(originalFile) {
        // 读取原始文件
        const fileBuffer = await this.readFileAsArrayBuffer(originalFile);
        
        // 生成伪装图片
        const disguisedImage = await this.createDisguisedImage(fileBuffer, originalFile);
        
        // 将原始文件嵌入到图片中
        const finalImage = await this.embedFileInImage(disguisedImage, fileBuffer, originalFile);
        
        return finalImage;
    }

    // 流式文件伪装方法
    async disguiseFileStream(originalFile) {
        // 使用流式处理器
        const disguisedImage = await streamProcessor.createDisguiseImageStream(originalFile);
        
        // 流式读取文件
        const fileBuffer = await streamProcessor.processFileStream(originalFile);
        
        // 流式嵌入数据
        const finalImageBuffer = await streamProcessor.embedDataStream(
            await this.canvasToArrayBuffer(disguisedImage), 
            fileBuffer, 
            originalFile.name
        );
        
        return new Blob([finalImageBuffer], { type: 'image/png' });
    }

    // 读取文件为ArrayBuffer
    async readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('读取文件失败'));
            reader.readAsArrayBuffer(file);
        });
    }

    // 创建伪装图片
    async createDisguisedImage(fileBuffer, originalFile) {
        const fileSize = fileBuffer.byteLength;
        const fileName = originalFile.name;
        const fileType = this.getFileType(originalFile);
        
        // 根据文件类型选择不同的伪装策略
        switch (fileType) {
            case 'archive':
                return await this.createArchiveDisguiseImage(fileSize, fileName);
            case 'video':
                return await this.createVideoDisguiseImage(fileSize, fileName);
            default:
                return await this.createGenericDisguiseImage(fileSize, fileName);
        }
    }

    // 创建压缩包伪装图片
    async createArchiveDisguiseImage(fileBuffer, fileName) {
        // 使用专门的压缩包处理器
        return await archiveProcessor.createArchiveDisguiseImage(fileBuffer, fileName);
    }

    // 创建视频伪装图片
    async createVideoDisguiseImage(fileBuffer, fileName) {
        // 使用专门的视频处理器
        return await videoProcessor.createVideoDisguiseImage(fileBuffer, fileName);
    }

    // 创建通用伪装图片
    async createGenericDisguiseImage(fileSize, fileName) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // 设置画布大小
        canvas.width = 800;
        canvas.height = 600;
        
        // 创建渐变背景
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#2ecc71');
        gradient.addColorStop(1, '#27ae60');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 添加装饰性元素
        this.addDecorativeElements(ctx, canvas.width, canvas.height);
        
        // 添加文件信息
        this.addFileInfo(ctx, fileName, fileSize, '文件');
        
        // 添加图标
        this.addGenericIcon(ctx, canvas.width, canvas.height);
        
        return canvas;
    }

    // 添加装饰性元素
    addDecorativeElements(ctx, width, height) {
        // 添加圆形装饰
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const radius = Math.random() * 50 + 10;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 添加线条装饰
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random() * width, Math.random() * height);
            ctx.lineTo(Math.random() * width, Math.random() * height);
            ctx.stroke();
        }
    }

    // 添加文件信息
    addFileInfo(ctx, fileName, fileSize, fileType) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        
        // 文件名
        const maxWidth = 600;
        const truncatedName = this.truncateText(ctx, fileName, maxWidth);
        ctx.fillText(truncatedName, ctx.canvas.width / 2, ctx.canvas.height / 2 - 40);
        
        // 文件类型
        ctx.font = '18px Arial';
        ctx.fillText(fileType, ctx.canvas.width / 2, ctx.canvas.height / 2);
        
        // 文件大小
        ctx.font = '16px Arial';
        ctx.fillText(this.formatFileSize(fileSize), ctx.canvas.width / 2, ctx.canvas.height / 2 + 30);
        
        // 时间戳
        ctx.font = '14px Arial';
        ctx.fillText(new Date().toLocaleString(), ctx.canvas.width / 2, ctx.canvas.height / 2 + 60);
    }

    // 添加压缩包图标
    addArchiveIcon(ctx, width, height) {
        const iconSize = 80;
        const x = width / 2 - iconSize / 2;
        const y = height / 2 - 120;
        
        // 绘制压缩包图标
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(x, y, iconSize, iconSize * 0.7);
        
        // 添加带子
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fillRect(x + 10, y + 10, iconSize - 20, 8);
        ctx.fillRect(x + 10, y + 30, iconSize - 20, 8);
        
        // 添加标签
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(x + 15, y + iconSize * 0.7 - 20, iconSize - 30, 15);
    }

    // 添加视频图标
    addVideoIcon(ctx, width, height) {
        const iconSize = 80;
        const x = width / 2 - iconSize / 2;
        const y = height / 2 - 120;
        
        // 绘制播放按钮
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(x + iconSize / 2, y + iconSize / 2, iconSize / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制三角形播放符号
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.beginPath();
        ctx.moveTo(x + iconSize / 2 - 10, y + iconSize / 2 - 15);
        ctx.lineTo(x + iconSize / 2 - 10, y + iconSize / 2 + 15);
        ctx.lineTo(x + iconSize / 2 + 15, y + iconSize / 2);
        ctx.closePath();
        ctx.fill();
    }

    // 添加通用图标
    addGenericIcon(ctx, width, height) {
        const iconSize = 80;
        const x = width / 2 - iconSize / 2;
        const y = height / 2 - 120;
        
        // 绘制文件图标
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(x, y, iconSize, iconSize * 0.8);
        
        // 添加折角
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.moveTo(x + iconSize * 0.7, y);
        ctx.lineTo(x + iconSize, y);
        ctx.lineTo(x + iconSize, y + iconSize * 0.3);
        ctx.closePath();
        ctx.fill();
    }

    // 将文件嵌入到图片中
    async embedFileInImage(canvas, fileBuffer, originalFile) {
        try {
            // 将画布转换为Blob
            const imageBlob = await this.canvasToBlob(canvas);
            
            // 读取图片数据
            const imageArrayBuffer = await this.readFileAsArrayBuffer(imageBlob);
            
            // 根据文件类型使用不同的嵌入方法
            if (this.getFileType(originalFile) === 'archive') {
                // 使用增强的压缩包嵌入方法
                const finalImageBuffer = archiveProcessor.embedArchiveData(imageArrayBuffer, fileBuffer, originalFile.name);
                return new Blob([finalImageBuffer], { type: 'image/png' });
            } else if (this.getFileType(originalFile) === 'video') {
                // 使用增强的视频嵌入方法
                const finalImageBuffer = videoProcessor.embedVideoData(imageArrayBuffer, fileBuffer, originalFile.name);
                return new Blob([finalImageBuffer], { type: 'image/png' });
            } else {
                // 使用标准嵌入方法
                const embeddedData = this.createEmbeddedData(fileBuffer, originalFile);
                const finalImageBuffer = this.embedDataInImageBuffer(imageArrayBuffer, embeddedData);
                return new Blob([finalImageBuffer], { type: 'image/png' });
            }
        } catch (error) {
            console.error('嵌入文件失败:', error);
            throw error;
        }
    }

    // 创建嵌入数据
    createEmbeddedData(fileBuffer, originalFile) {
        const metadata = {
            originalName: originalFile.name,
            originalSize: originalFile.size,
            originalType: originalFile.type,
            timestamp: Date.now(),
            version: '1.0'
        };
        
        const metadataJson = JSON.stringify(metadata);
        const metadataBuffer = new TextEncoder().encode(metadataJson);
        
        // 创建数据包
        const dataPacket = new Uint8Array(4 + metadataBuffer.length + fileBuffer.byteLength);
        const view = new DataView(dataPacket.buffer);
        
        // 写入元数据长度
        view.setUint32(0, metadataBuffer.length, false);
        
        // 写入元数据
        dataPacket.set(metadataBuffer, 4);
        
        // 写入文件数据
        dataPacket.set(new Uint8Array(fileBuffer), 4 + metadataBuffer.length);
        
        return dataPacket;
    }

    // 将数据嵌入到图片缓冲区
    embedDataInImageBuffer(imageBuffer, dataBuffer) {
        const imageView = new Uint8Array(imageBuffer);
        const dataView = new Uint8Array(dataBuffer);
        
        // 动态调整图片大小以容纳任意大小的文件
        const requiredBytes = dataBuffer.byteLength * 8; // 每个字节需要8个像素
        const currentImageSize = imageView.length;
        
        // 如果文件太大，扩展图片尺寸
        if (requiredBytes > currentImageSize - 1000) {
            const newSize = Math.max(currentImageSize * 2, requiredBytes + 1000);
            const newImageBuffer = new ArrayBuffer(newSize);
            const newImageView = new Uint8Array(newImageBuffer);
            
            // 复制原始图片数据
            newImageView.set(imageView);
            
            // 用白色填充剩余空间
            for (let i = currentImageSize; i < newSize; i++) {
                newImageView[i] = 255; // 白色
            }
            
            // 更新引用
            imageView.set(newImageView);
        }
        
        // 在图片末尾添加标记
        const marker = new TextEncoder().encode('DISGUISED_FILE_MARKER');
        imageView.set(marker, imageView.length - marker.length);
        
        // 嵌入数据长度
        const lengthBuffer = new Uint8Array(4);
        const lengthView = new DataView(lengthBuffer.buffer);
        lengthView.setUint32(0, dataBuffer.byteLength, false);
        imageView.set(lengthBuffer, imageView.length - marker.length - 4);
        
        // 嵌入实际数据（使用LSB隐写术）
        let pixelIndex = 0;
        for (let i = 0; i < dataView.length; i++) {
            const byte = dataView[i];
            for (let bit = 7; bit >= 0; bit--) {
                if (pixelIndex < imageView.length - marker.length - 4) {
                    const bitValue = (byte >> bit) & 1;
                    imageView[pixelIndex] = (imageView[pixelIndex] & 0xFE) | bitValue;
                    pixelIndex++;
                }
            }
        }
        
        return imageBuffer;
    }

    // 画布转Blob
    canvasToBlob(canvas) {
        return new Promise((resolve) => {
            canvas.toBlob(resolve, 'image/png', this.compressionLevel / 10);
        });
    }

    // 画布转ArrayBuffer
    async canvasToArrayBuffer(canvas) {
        const blob = await this.canvasToBlob(canvas);
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('转换画布失败'));
            reader.readAsArrayBuffer(blob);
        });
    }

    // 截断文本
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

    // 格式化文件大小
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // 获取文件类型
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

    // 验证伪装文件
    async validateDisguisedFile(disguisedBlob) {
        try {
            const arrayBuffer = await this.readFileAsArrayBuffer(disguisedBlob);
            const view = new Uint8Array(arrayBuffer);
            
            // 检查PNG文件头
            if (view[0] !== 0x89 || view[1] !== 0x50 || view[2] !== 0x4E || view[3] !== 0x47) {
                return false;
            }
            
            // 检查标记
            const marker = new TextEncoder().encode('DISGUISED_FILE_MARKER');
            const markerIndex = this.findMarker(view, marker);
            
            if (markerIndex === -1) {
                return false;
            }
            
            return true;
        } catch (error) {
            console.error('验证伪装文件失败:', error);
            return false;
        }
    }

    // 查找标记
    findMarker(view, marker) {
        for (let i = view.length - marker.length; i >= 0; i--) {
            let found = true;
            for (let j = 0; j < marker.length; j++) {
                if (view[i + j] !== marker[j]) {
                    found = false;
                    break;
                }
            }
            if (found) {
                return i;
            }
        }
        return -1;
    }
}
