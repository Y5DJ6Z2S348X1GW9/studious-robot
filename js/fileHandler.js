// 文件处理器 - 处理文件操作和验证
class FileHandler {
    constructor() {
        this.supportedFormats = {
            archive: [
                'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'lz4', 'zst',
                'cab', 'iso', 'dmg', 'pkg', 'deb', 'rpm', 'msi'
            ],
            video: [
                'mp4', 'avi', 'mov', 'mkv', 'webm', 'flv', 'wmv', '3gp', 'asf',
                'm4v', 'mpg', 'mpeg', 'vob', 'ogv', 'mts', 'm2ts', 'ts'
            ],
            image: [
                'jpg', 'jpeg', 'png', 'gif', 'bmp', 'tiff', 'webp', 'svg',
                'ico', 'psd', 'raw', 'heic', 'heif'
            ]
        };
        
        this.mimeTypes = {
            archive: [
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
                'application/vnd.ms-cab-compressed',
                'application/x-iso9660-image',
                'application/x-apple-diskimage',
                'application/x-apple-installer-package',
                'application/vnd.debian.binary-package',
                'application/x-rpm',
                'application/x-msdownload'
            ],
            video: [
                'video/mp4',
                'video/avi',
                'video/quicktime',
                'video/x-msvideo',
                'video/x-matroska',
                'video/webm',
                'video/x-flv',
                'video/x-ms-wmv',
                'video/3gpp',
                'video/x-ms-asf',
                'video/x-m4v',
                'video/mpeg',
                'video/dvd',
                'video/ogg',
                'video/mp2t'
            ]
        };
    }

    // 验证文件类型
    validateFile(file) {
        if (!file || !file.name) {
            return { valid: false, reason: '无效的文件' };
        }

        // 完全无文件大小限制 - 支持任意大小的文件
        // 浏览器内存限制是浏览器的问题，不是我们代码的限制

        // 检查文件扩展名
        const extension = this.getFileExtension(file.name);
        const fileType = this.getFileTypeByExtension(extension);
        
        if (!fileType) {
            return { valid: false, reason: '不支持的文件格式' };
        }

        // 检查MIME类型
        if (file.type && !this.isValidMimeType(file.type, fileType)) {
            console.warn(`MIME类型不匹配: ${file.type}, 但扩展名是 ${extension}`);
        }

        return { valid: true, type: fileType, extension: extension };
    }

    // 获取文件扩展名
    getFileExtension(filename) {
        const parts = filename.split('.');
        if (parts.length < 2) return '';
        return parts[parts.length - 1].toLowerCase();
    }

    // 根据扩展名获取文件类型
    getFileTypeByExtension(extension) {
        for (const [type, extensions] of Object.entries(this.supportedFormats)) {
            if (extensions.includes(extension)) {
                return type;
            }
        }
        return null;
    }

    // 验证MIME类型
    isValidMimeType(mimeType, fileType) {
        const validMimes = this.mimeTypes[fileType];
        return validMimes && validMimes.includes(mimeType);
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

    // 读取文件为Blob
    async readFileAsBlob(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const blob = new Blob([reader.result], { type: file.type });
                resolve(blob);
            };
            reader.onerror = () => reject(new Error('读取文件失败'));
            reader.readAsArrayBuffer(file);
        });
    }

    // 创建文件信息对象
    createFileInfo(file) {
        const validation = this.validateFile(file);
        if (!validation.valid) {
            throw new Error(validation.reason);
        }

        return {
            id: this.generateFileId(),
            name: file.name,
            size: file.size,
            type: validation.type,
            extension: validation.extension,
            mimeType: file.type,
            lastModified: file.lastModified,
            file: file
        };
    }

    // 生成唯一文件ID
    generateFileId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 格式化文件大小
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // 获取文件类型图标
    getFileTypeIcon(fileType) {
        const icons = {
            archive: 'images/icon-archive.svg',
            video: 'images/icon-video.svg',
            image: 'images/icon-image.svg',
            other: 'images/icon-file.svg'
        };
        return icons[fileType] || icons.other;
    }

    // 检查文件是否损坏
    async checkFileIntegrity(file) {
        try {
            // 对于压缩包，尝试读取文件头
            if (this.getFileTypeByExtension(this.getFileExtension(file.name)) === 'archive') {
                const arrayBuffer = await this.readFileAsArrayBuffer(file);
                return this.validateArchiveHeader(arrayBuffer);
            }
            
            // 对于视频文件，检查文件头
            if (this.getFileTypeByExtension(this.getFileExtension(file.name)) === 'video') {
                const arrayBuffer = await this.readFileAsArrayBuffer(file);
                return this.validateVideoHeader(arrayBuffer);
            }
            
            return true;
        } catch (error) {
            console.error('文件完整性检查失败:', error);
            return false;
        }
    }

    // 验证压缩包文件头
    validateArchiveHeader(arrayBuffer) {
        const view = new Uint8Array(arrayBuffer);
        
        // ZIP文件头: PK
        if (view[0] === 0x50 && view[1] === 0x4B) {
            return true;
        }
        
        // RAR文件头: Rar!
        if (view[0] === 0x52 && view[1] === 0x61 && view[2] === 0x72 && view[3] === 0x21) {
            return true;
        }
        
        // 7Z文件头: 7z
        if (view[0] === 0x37 && view[1] === 0x7A && view[2] === 0xBC && view[3] === 0xAF) {
            return true;
        }
        
        // TAR文件头检查
        if (this.isTarFile(view)) {
            return true;
        }
        
        return false;
    }

    // 验证视频文件头
    validateVideoHeader(arrayBuffer) {
        const view = new Uint8Array(arrayBuffer);
        
        // MP4文件头: ftyp
        if (view[4] === 0x66 && view[5] === 0x74 && view[6] === 0x79 && view[7] === 0x70) {
            return true;
        }
        
        // AVI文件头: RIFF
        if (view[0] === 0x52 && view[1] === 0x49 && view[2] === 0x46 && view[3] === 0x46) {
            return true;
        }
        
        // MOV文件头: ftyp
        if (view[4] === 0x66 && view[5] === 0x74 && view[6] === 0x79 && view[7] === 0x70) {
            return true;
        }
        
        // MKV文件头: 1A 45 DF A3
        if (view[0] === 0x1A && view[1] === 0x45 && view[2] === 0xDF && view[3] === 0xA3) {
            return true;
        }
        
        return false;
    }

    // 检查是否为TAR文件
    isTarFile(view) {
        // TAR文件通常以512字节的块为单位
        // 检查文件名区域是否包含可打印字符
        for (let i = 0; i < 100; i++) {
            if (view[i] === 0) break;
            if (view[i] < 32 || view[i] > 126) {
                return false;
            }
        }
        return true;
    }

    // 批量处理文件
    async processFiles(files) {
        const results = [];
        
        for (const file of files) {
            try {
                const fileInfo = this.createFileInfo(file);
                const isValid = await this.checkFileIntegrity(file);
                
                results.push({
                    ...fileInfo,
                    valid: isValid,
                    error: isValid ? null : '文件可能已损坏'
                });
            } catch (error) {
                results.push({
                    id: this.generateFileId(),
                    name: file.name,
                    size: file.size,
                    type: 'unknown',
                    valid: false,
                    error: error.message
                });
            }
        }
        
        return results;
    }

    // 获取文件统计信息
    getFileStats(files) {
        const stats = {
            total: files.length,
            totalSize: 0,
            byType: {},
            valid: 0,
            invalid: 0
        };
        
        files.forEach(file => {
            stats.totalSize += file.size;
            
            const type = this.getFileTypeByExtension(this.getFileExtension(file.name));
            if (!stats.byType[type]) {
                stats.byType[type] = { count: 0, size: 0 };
            }
            stats.byType[type].count++;
            stats.byType[type].size += file.size;
            
            if (file.valid !== false) {
                stats.valid++;
            } else {
                stats.invalid++;
            }
        });
        
        return stats;
    }
}
