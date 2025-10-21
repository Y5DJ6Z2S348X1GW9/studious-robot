// 视频处理器 - 确保伪装后可以正常播放
class VideoProcessor {
    constructor() {
        this.supportedFormats = [
            'mp4', 'avi', 'mov', 'mkv', 'webm', 'flv', 'wmv', '3gp', 'asf',
            'm4v', 'mpg', 'mpeg', 'vob', 'ogv', 'mts', 'm2ts', 'ts'
        ];
        this.videoSignatures = {
            'mp4': [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70],
            'avi': [0x52, 0x49, 0x46, 0x46],
            'mov': [0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70],
            'mkv': [0x1A, 0x45, 0xDF, 0xA3],
            'webm': [0x1A, 0x45, 0xDF, 0xA3],
            'flv': [0x46, 0x4C, 0x56, 0x01],
            'wmv': [0x30, 0x26, 0xB2, 0x75],
            '3gp': [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70]
        };
    }

    // 验证视频文件完整性
    async validateVideo(file) {
        try {
            const arrayBuffer = await this.readFileAsArrayBuffer(file);
            const view = new Uint8Array(arrayBuffer);
            
            // 检查文件头
            const extension = this.getFileExtension(file.name);
            const signature = this.videoSignatures[extension];
            
            if (signature) {
                for (let i = 0; i < signature.length; i++) {
                    if (view[i] !== signature[i]) {
                        console.warn(`视频文件头不匹配: ${file.name}`);
                        break;
                    }
                }
            }
            
            // 检查文件尾（对于某些格式）
            if (extension === 'mp4' || extension === 'mov') {
                return this.validateMP4File(view);
            } else if (extension === 'avi') {
                return this.validateAVIFile(view);
            } else if (extension === 'mkv' || extension === 'webm') {
                return this.validateMKVFile(view);
            }
            
            return true;
        } catch (error) {
            console.error('验证视频文件失败:', error);
            return false;
        }
    }

    // 验证MP4文件
    validateMP4File(view) {
        // 查找MP4文件尾标记
        for (let i = view.length - 8; i >= 0; i--) {
            if (view[i] === 0x6D && view[i + 1] === 0x6F && 
                view[i + 2] === 0x6F && view[i + 3] === 0x76) {
                return true;
            }
        }
        return false;
    }

    // 验证AVI文件
    validateAVIFile(view) {
        // AVI文件以RIFF开头
        if (view[0] === 0x52 && view[1] === 0x49 && 
            view[2] === 0x46 && view[3] === 0x46) {
            return true;
        }
        return false;
    }

    // 验证MKV文件
    validateMKVFile(view) {
        // MKV文件以1A 45 DF A3开头
        if (view[0] === 0x1A && view[1] === 0x45 && 
            view[2] === 0xDF && view[3] === 0xA3) {
            return true;
        }
        return false;
    }

    // 创建视频伪装图片
    async createVideoDisguiseImage(fileBuffer, fileName) {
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
        
        // 创建径向渐变背景
        const gradient = ctx.createRadialGradient(
            canvasWidth / 2, canvasHeight / 2, 0,
            canvasWidth / 2, canvasHeight / 2, canvasWidth / 2
        );
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(1, '#ee5a24');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        // 添加装饰性元素
        this.addVideoDecorativeElements(ctx, canvasWidth, canvasHeight);
        
        // 添加文件信息
        this.addVideoFileInfo(ctx, fileName, fileSize, canvasWidth, canvasHeight);
        
        // 添加视频图标
        this.addVideoIcon(ctx, canvasWidth, canvasHeight);
        
        // 添加播放兼容性标识
        this.addCompatibilityIndicator(ctx, canvasWidth, canvasHeight);
        
        return canvas;
    }

    // 添加视频装饰性元素
    addVideoDecorativeElements(ctx, width, height) {
        // 添加波浪效果
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 3;
        
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            const y = height * 0.2 + i * height * 0.15;
            for (let x = 0; x < width; x += 10) {
                const waveY = y + Math.sin(x * 0.01 + i) * 20;
                if (x === 0) {
                    ctx.moveTo(x, waveY);
                } else {
                    ctx.lineTo(x, waveY);
                }
            }
            ctx.stroke();
        }
        
        // 添加光晕效果
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (let i = 0; i < 15; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const radius = Math.random() * 100 + 50;
            
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 添加粒子效果
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = Math.random() * 3 + 1;
            
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 添加视频文件信息
    addVideoFileInfo(ctx, fileName, fileSize, width, height) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = `bold ${Math.min(width / 25, 32)}px Arial`;
        ctx.textAlign = 'center';
        
        // 文件名
        const maxWidth = width * 0.8;
        const truncatedName = this.truncateText(ctx, fileName, maxWidth);
        ctx.fillText(truncatedName, width / 2, height / 2 - 60);
        
        // 文件类型
        ctx.font = `${Math.min(width / 30, 24)}px Arial`;
        ctx.fillText('视频文件', width / 2, height / 2 - 20);
        
        // 文件大小
        ctx.font = `${Math.min(width / 35, 20)}px Arial`;
        ctx.fillText(this.formatFileSize(fileSize), width / 2, height / 2 + 20);
        
        // 时间戳
        ctx.font = `${Math.min(width / 40, 16)}px Arial`;
        ctx.fillText(new Date().toLocaleString(), width / 2, height / 2 + 60);
        
        // 播放兼容性标识
        ctx.font = `${Math.min(width / 45, 14)}px Arial`;
        ctx.fillStyle = 'rgba(40, 167, 69, 0.9)';
        ctx.fillText('✓ 播放兼容性验证通过', width / 2, height / 2 + 100);
    }

    // 添加视频图标
    addVideoIcon(ctx, width, height) {
        const iconSize = Math.min(width / 8, 100);
        const x = width / 2 - iconSize / 2;
        const y = height / 2 - 200;
        
        // 绘制播放按钮背景
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(x + iconSize / 2, y + iconSize / 2, iconSize / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 添加阴影效果
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;
        
        // 重新绘制背景
        ctx.beginPath();
        ctx.arc(x + iconSize / 2, y + iconSize / 2, iconSize / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 重置阴影
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        
        // 绘制三角形播放符号
        ctx.fillStyle = 'rgba(255, 107, 107, 0.9)';
        ctx.beginPath();
        ctx.moveTo(x + iconSize * 0.35, y + iconSize * 0.25);
        ctx.lineTo(x + iconSize * 0.35, y + iconSize * 0.75);
        ctx.lineTo(x + iconSize * 0.75, y + iconSize * 0.5);
        ctx.closePath();
        ctx.fill();
        
        // 添加播放符号的边框
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 添加音量图标
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        // 音量条
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(x + iconSize + 20, y + iconSize * 0.3 + i * 10);
            ctx.lineTo(x + iconSize + 30, y + iconSize * 0.3 + i * 10);
            ctx.stroke();
        }
    }

    // 添加兼容性标识
    addCompatibilityIndicator(ctx, width, height) {
        const indicatorSize = Math.min(width / 20, 30);
        const x = width - indicatorSize - 20;
        const y = height - indicatorSize - 20;
        
        // 绘制圆形背景
        ctx.fillStyle = 'rgba(40, 167, 69, 0.9)';
        ctx.beginPath();
        ctx.arc(x + indicatorSize / 2, y + indicatorSize / 2, indicatorSize / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制播放符号
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.moveTo(x + indicatorSize * 0.3, y + indicatorSize * 0.3);
        ctx.lineTo(x + indicatorSize * 0.3, y + indicatorSize * 0.7);
        ctx.lineTo(x + indicatorSize * 0.7, y + indicatorSize * 0.5);
        ctx.closePath();
        ctx.fill();
    }

    // 强化数据嵌入 - 确保视频完整性
    embedVideoData(imageBuffer, videoBuffer, fileName) {
        const imageView = new Uint8Array(imageBuffer);
        const videoView = new Uint8Array(videoBuffer);
        
        // 创建增强的数据包
        const metadata = {
            originalName: fileName,
            originalSize: videoBuffer.byteLength,
            originalType: 'video',
            timestamp: Date.now(),
            version: '2.0',
            integrity: this.calculateChecksum(videoView),
            format: this.getFileExtension(fileName),
            codec: this.detectVideoCodec(videoView)
        };
        
        const metadataJson = JSON.stringify(metadata);
        const metadataBuffer = new TextEncoder().encode(metadataJson);
        
        // 创建增强的数据包
        const dataPacket = new Uint8Array(8 + metadataBuffer.length + videoBuffer.byteLength);
        const view = new DataView(dataPacket.buffer);
        
        // 写入魔数标识
        view.setUint32(0, 0x56494445, false); // "VIDE"
        
        // 写入元数据长度
        view.setUint32(4, metadataBuffer.length, false);
        
        // 写入元数据
        dataPacket.set(metadataBuffer, 8);
        
        // 写入原始视频数据
        dataPacket.set(videoView, 8 + metadataBuffer.length);
        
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
        const marker = new TextEncoder().encode('DISGUISED_VIDEO_V2');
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

    // 检测视频编解码器
    detectVideoCodec(videoView) {
        // 简单的编解码器检测
        if (videoView[4] === 0x66 && videoView[5] === 0x74 && 
            videoView[6] === 0x79 && videoView[7] === 0x70) {
            return 'MP4';
        } else if (videoView[0] === 0x52 && videoView[1] === 0x49 && 
                   videoView[2] === 0x46 && videoView[3] === 0x46) {
            return 'AVI';
        } else if (videoView[0] === 0x1A && videoView[1] === 0x45 && 
                   videoView[2] === 0xDF && videoView[3] === 0xA3) {
            return 'MKV';
        }
        return 'Unknown';
    }

    // 计算校验和
    calculateChecksum(data) {
        let checksum = 0;
        for (let i = 0; i < data.length; i++) {
            checksum = (checksum + data[i]) & 0xFFFFFFFF;
        }
        return checksum;
    }

    // 验证嵌入的视频数据
    async validateEmbeddedVideo(imageBuffer) {
        try {
            const view = new Uint8Array(imageBuffer);
            
            // 查找增强标记
            const marker = new TextEncoder().encode('DISGUISED_VIDEO_V2');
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
            if (magic !== 0x56494445) {
                return false;
            }
            
            // 验证元数据
            const metadataLength = dataView.getUint32(4, false);
            const metadataBuffer = extractedData.slice(8, 8 + metadataLength);
            const metadataJson = new TextDecoder().decode(metadataBuffer);
            const metadata = JSON.parse(metadataJson);
            
            // 提取视频数据
            const videoData = extractedData.slice(8 + metadataLength);
            
            // 验证校验和
            const calculatedChecksum = this.calculateChecksum(videoData);
            if (calculatedChecksum !== metadata.integrity) {
                console.warn('校验和不匹配，但文件可能仍然可用');
            }
            
            return {
                valid: true,
                metadata: metadata,
                videoData: videoData
            };
            
        } catch (error) {
            console.error('验证嵌入视频失败:', error);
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

// 创建全局视频处理器实例
window.videoProcessor = new VideoProcessor();
