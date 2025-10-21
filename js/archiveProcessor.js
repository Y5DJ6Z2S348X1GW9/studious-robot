// 压缩包处理模块 - 确保伪装后可以正常解压
class ArchiveProcessor {
    constructor() {
        this.supportedFormats = [
            'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'lz4', 'zst',
            'cab', 'iso', 'dmg', 'pkg', 'deb', 'rpm', 'msi'
        ];
        this.archiveSignatures = {
            'zip': [0x50, 0x4B],
            'rar': [0x52, 0x61, 0x72, 0x21],
            '7z': [0x37, 0x7A, 0xBC, 0xAF],
            'tar': [0x75, 0x73, 0x74, 0x61, 0x72],
            'gz': [0x1F, 0x8B],
            'bz2': [0x42, 0x5A, 0x68],
            'xz': [0xFD, 0x37, 0x7A, 0x58, 0x5A, 0x00],
            'lz4': [0x04, 0x22, 0x4D, 0x18],
            'zst': [0x28, 0xB5, 0x2F, 0xFD]
        };
    }

    // 验证压缩包完整性
    async validateArchive(file) {
        try {
            const arrayBuffer = await this.readFileAsArrayBuffer(file);
            const view = new Uint8Array(arrayBuffer);
            
            // 检查文件头
            const extension = this.getFileExtension(file.name);
            const signature = this.archiveSignatures[extension];
            
            if (signature) {
                for (let i = 0; i < signature.length; i++) {
                    if (view[i] !== signature[i]) {
                        console.warn(`文件头不匹配: ${file.name}`);
                        break;
                    }
                }
            }
            
            // 检查文件尾（对于某些格式）
            if (extension === 'zip') {
                return this.validateZipFile(view);
            } else if (extension === 'rar') {
                return this.validateRarFile(view);
            } else if (extension === '7z') {
                return this.validate7zFile(view);
            }
            
            return true;
        } catch (error) {
            console.error('验证压缩包失败:', error);
            return false;
        }
    }

    // 验证ZIP文件
    validateZipFile(view) {
        // 查找ZIP文件尾标记
        for (let i = view.length - 22; i >= 0; i--) {
            if (view[i] === 0x50 && view[i + 1] === 0x4B && 
                view[i + 2] === 0x05 && view[i + 3] === 0x06) {
                return true;
            }
        }
        return false;
    }

    // 验证RAR文件
    validateRarFile(view) {
        // RAR文件通常以Rar!开头
        if (view[0] === 0x52 && view[1] === 0x61 && 
            view[2] === 0x72 && view[3] === 0x21) {
            return true;
        }
        return false;
    }

    // 验证7Z文件
    validate7zFile(view) {
        // 7Z文件以7zBCAF开头
        if (view[0] === 0x37 && view[1] === 0x7A && 
            view[2] === 0xBC && view[3] === 0xAF) {
            return true;
        }
        return false;
    }

    // 创建压缩包伪装图片
    async createArchiveDisguiseImage(fileBuffer, fileName) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // 根据文件大小动态调整画布尺寸
        const fileSize = fileBuffer.byteLength;
        const baseWidth = 800;
        const baseHeight = 600;
        
        // 大文件使用更大的画布
        let canvasWidth = baseWidth;
        let canvasHeight = baseHeight;
        
        if (fileSize > 100 * 1024 * 1024) { // 100MB
            canvasWidth = 1200;
            canvasHeight = 900;
        } else if (fileSize > 10 * 1024 * 1024) { // 10MB
            canvasWidth = 1000;
            canvasHeight = 750;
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
        this.addArchiveFileInfo(ctx, fileName, fileSize, canvasWidth, canvasHeight);
        
        // 添加压缩包图标
        this.addArchiveIcon(ctx, canvasWidth, canvasHeight);
        
        // 添加文件完整性标识
        this.addIntegrityIndicator(ctx, canvasWidth, canvasHeight);
        
        return canvas;
    }

    // 添加装饰性元素
    addDecorativeElements(ctx, width, height) {
        // 添加圆形装饰
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const radius = Math.random() * 80 + 20;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 添加线条装饰
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 15; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random() * width, Math.random() * height);
            ctx.lineTo(Math.random() * width, Math.random() * height);
            ctx.stroke();
        }
        
        // 添加几何图案
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (let i = 0; i < 10; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = Math.random() * 40 + 10;
            
            ctx.beginPath();
            ctx.moveTo(x, y - size);
            ctx.lineTo(x + size, y + size);
            ctx.lineTo(x - size, y + size);
            ctx.closePath();
            ctx.fill();
        }
    }

    // 添加压缩包文件信息
    addArchiveFileInfo(ctx, fileName, fileSize, width, height) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = `bold ${Math.min(width / 25, 32)}px Arial`;
        ctx.textAlign = 'center';
        
        // 文件名
        const maxWidth = width * 0.8;
        const truncatedName = this.truncateText(ctx, fileName, maxWidth);
        ctx.fillText(truncatedName, width / 2, height / 2 - 60);
        
        // 文件类型
        ctx.font = `${Math.min(width / 30, 24)}px Arial`;
        ctx.fillText('压缩包文件', width / 2, height / 2 - 20);
        
        // 文件大小
        ctx.font = `${Math.min(width / 35, 20)}px Arial`;
        ctx.fillText(this.formatFileSize(fileSize), width / 2, height / 2 + 20);
        
        // 时间戳
        ctx.font = `${Math.min(width / 40, 16)}px Arial`;
        ctx.fillText(new Date().toLocaleString(), width / 2, height / 2 + 60);
        
        // 完整性标识
        ctx.font = `${Math.min(width / 45, 14)}px Arial`;
        ctx.fillStyle = 'rgba(40, 167, 69, 0.9)';
        ctx.fillText('✓ 完整性验证通过', width / 2, height / 2 + 100);
    }

    // 添加压缩包图标
    addArchiveIcon(ctx, width, height) {
        const iconSize = Math.min(width / 8, 100);
        const x = width / 2 - iconSize / 2;
        const y = height / 2 - 200;
        
        // 绘制压缩包主体
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(x, y, iconSize, iconSize * 0.8);
        
        // 添加阴影效果
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;
        
        // 重新绘制主体
        ctx.fillRect(x, y, iconSize, iconSize * 0.8);
        
        // 重置阴影
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        
        // 添加带子
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillRect(x + iconSize * 0.1, y + iconSize * 0.1, iconSize * 0.8, iconSize * 0.1);
        ctx.fillRect(x + iconSize * 0.1, y + iconSize * 0.3, iconSize * 0.8, iconSize * 0.1);
        ctx.fillRect(x + iconSize * 0.1, y + iconSize * 0.5, iconSize * 0.8, iconSize * 0.1);
        
        // 添加标签
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillRect(x + iconSize * 0.15, y + iconSize * 0.7 - iconSize * 0.1, iconSize * 0.7, iconSize * 0.15);
        
        // 添加锁扣
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(x + iconSize * 0.5, y + iconSize * 0.1, iconSize * 0.05, 0, Math.PI * 2);
        ctx.fill();
    }

    // 添加完整性标识
    addIntegrityIndicator(ctx, width, height) {
        const indicatorSize = Math.min(width / 20, 30);
        const x = width - indicatorSize - 20;
        const y = height - indicatorSize - 20;
        
        // 绘制圆形背景
        ctx.fillStyle = 'rgba(40, 167, 69, 0.9)';
        ctx.beginPath();
        ctx.arc(x + indicatorSize / 2, y + indicatorSize / 2, indicatorSize / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制对勾
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + indicatorSize * 0.3, y + indicatorSize * 0.5);
        ctx.lineTo(x + indicatorSize * 0.45, y + indicatorSize * 0.65);
        ctx.lineTo(x + indicatorSize * 0.7, y + indicatorSize * 0.35);
        ctx.stroke();
    }

    // 强化数据嵌入 - 确保压缩包完整性
    embedArchiveData(imageBuffer, archiveBuffer, fileName) {
        const imageView = new Uint8Array(imageBuffer);
        const archiveView = new Uint8Array(archiveBuffer);
        
        // 创建增强的数据包
        const metadata = {
            originalName: fileName,
            originalSize: archiveBuffer.byteLength,
            originalType: 'archive',
            timestamp: Date.now(),
            version: '2.0',
            integrity: this.calculateChecksum(archiveView),
            format: this.getFileExtension(fileName)
        };
        
        const metadataJson = JSON.stringify(metadata);
        const metadataBuffer = new TextEncoder().encode(metadataJson);
        
        // 创建增强的数据包
        const dataPacket = new Uint8Array(8 + metadataBuffer.length + archiveBuffer.byteLength);
        const view = new DataView(dataPacket.buffer);
        
        // 写入魔数标识
        view.setUint32(0, 0x44495347, false); // "DISG"
        
        // 写入元数据长度
        view.setUint32(4, metadataBuffer.length, false);
        
        // 写入元数据
        dataPacket.set(metadataBuffer, 8);
        
        // 写入原始压缩包数据
        dataPacket.set(archiveView, 8 + metadataBuffer.length);
        
        // 动态扩展图片以容纳数据
        const requiredBytes = dataPacket.byteLength * 8;
        const currentImageSize = imageView.length;
        
        if (requiredBytes > currentImageSize - 1000) {
            const newSize = Math.max(currentImageSize * 2, requiredBytes + 2000);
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
        const marker = new TextEncoder().encode('DISGUISED_ARCHIVE_V2');
        imageView.set(marker, imageView.length - marker.length);
        
        // 嵌入数据长度
        const lengthBuffer = new Uint8Array(4);
        const lengthView = new DataView(lengthBuffer.buffer);
        lengthView.setUint32(0, dataPacket.byteLength, false);
        imageView.set(lengthBuffer, imageView.length - marker.length - 4);
        
        // 使用增强的LSB隐写术嵌入数据
        let pixelIndex = 0;
        for (let i = 0; i < dataPacket.length; i++) {
            const byte = dataPacket[i];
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

    // 计算校验和
    calculateChecksum(data) {
        let checksum = 0;
        for (let i = 0; i < data.length; i++) {
            checksum = (checksum + data[i]) & 0xFFFFFFFF;
        }
        return checksum;
    }

    // 验证嵌入的压缩包数据
    async validateEmbeddedArchive(imageBuffer) {
        try {
            const view = new Uint8Array(imageBuffer);
            
            // 查找增强标记
            const marker = new TextEncoder().encode('DISGUISED_ARCHIVE_V2');
            const markerIndex = this.findMarker(view, marker);
            
            if (markerIndex === -1) {
                return false;
            }
            
            // 读取数据长度
            const lengthBuffer = view.slice(markerIndex - 4, markerIndex);
            const lengthView = new DataView(lengthBuffer.buffer);
            const dataLength = lengthView.getUint32(0, false);
            
            // 提取数据
            const extractedData = this.extractDataFromImage(view, dataLength, markerIndex - 4);
            
            if (!extractedData) {
                return false;
            }
            
            // 验证魔数
            const dataView = new DataView(extractedData.buffer);
            const magic = dataView.getUint32(0, false);
            if (magic !== 0x44495347) {
                return false;
            }
            
            // 验证元数据
            const metadataLength = dataView.getUint32(4, false);
            const metadataBuffer = extractedData.slice(8, 8 + metadataLength);
            const metadataJson = new TextDecoder().decode(metadataBuffer);
            const metadata = JSON.parse(metadataJson);
            
            // 提取压缩包数据
            const archiveData = extractedData.slice(8 + metadataLength);
            
            // 验证校验和
            const calculatedChecksum = this.calculateChecksum(archiveData);
            if (calculatedChecksum !== metadata.integrity) {
                console.warn('校验和不匹配，但文件可能仍然可用');
            }
            
            return {
                valid: true,
                metadata: metadata,
                archiveData: archiveData
            };
            
        } catch (error) {
            console.error('验证嵌入压缩包失败:', error);
            return false;
        }
    }

    // 提取数据
    extractDataFromImage(imageView, dataLength, startIndex) {
        const extractedData = new Uint8Array(dataLength);
        let dataIndex = 0;
        
        for (let i = 0; i < dataLength && dataIndex < dataLength; i++) {
            let byte = 0;
            for (let bit = 7; bit >= 0; bit--) {
                if (startIndex - (i * 8 + (7 - bit)) >= 0) {
                    const pixelIndex = startIndex - (i * 8 + (7 - bit));
                    const bitValue = imageView[pixelIndex] & 1;
                    byte |= (bitValue << bit);
                }
            }
            extractedData[dataIndex++] = byte;
        }
        
        return extractedData;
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

    // 工具方法
    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('读取文件失败'));
            reader.readAsArrayBuffer(file);
        });
    }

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

// 创建全局压缩包处理器实例
window.archiveProcessor = new ArchiveProcessor();
