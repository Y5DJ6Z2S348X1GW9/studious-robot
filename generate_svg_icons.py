#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
简化版图片生成器 - 使用基础库生成SVG图标
"""

import os
import json
from datetime import datetime

class SimpleImageGenerator:
    def __init__(self):
        self.output_dir = "images"
        self.ensure_output_dir()
        
        # 颜色主题
        self.colors = {
            'primary': '#667eea',
            'secondary': '#764ba2',
            'success': '#28a745',
            'warning': '#ffc107',
            'danger': '#dc3545',
            'info': '#17a2b8',
            'light': '#f8f9fa',
            'dark': '#343a40',
            'white': '#ffffff',
            'black': '#000000'
        }

    def ensure_output_dir(self):
        """确保输出目录存在"""
        if not os.path.exists(self.output_dir):
            os.makedirs(self.output_dir)
            print(f"创建输出目录: {self.output_dir}")

    def create_svg_icon(self, filename, svg_content):
        """创建SVG图标"""
        filepath = os.path.join(self.output_dir, filename)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(svg_content)
        print(f"✓ 生成图标: {filename}")

    def create_logo_svg(self):
        """创建Logo SVG"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:{self.colors['primary']};stop-opacity:1" />
      <stop offset="100%" style="stop-color:{self.colors['secondary']};stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- 背景圆形 -->
  <circle cx="100" cy="100" r="90" fill="url(#logoGradient)"/>
  
  <!-- 文件图标 -->
  <rect x="60" y="70" width="80" height="60" fill="{self.colors['white']}" rx="5"/>
  
  <!-- 文件折角 -->
  <path d="M 120 70 L 140 70 L 140 85 L 120 70 Z" fill="{self.colors['secondary']}"/>
  
  <!-- 文字 -->
  <text x="100" y="160" text-anchor="middle" font-family="Arial, sans-serif" 
        font-size="24" font-weight="bold" fill="{self.colors['dark']}">伪装</text>
</svg>'''
        
        self.create_svg_icon('logo.svg', svg)

    def create_favicon_svg(self):
        """创建Favicon SVG"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <circle cx="16" cy="16" r="14" fill="{self.colors['primary']}"/>
  <rect x="8" y="10" width="16" height="12" fill="{self.colors['white']}" rx="2"/>
  <path d="M 20 10 L 24 10 L 24 14 L 20 10 Z" fill="{self.colors['secondary']}"/>
</svg>'''
        
        self.create_svg_icon('favicon.svg', svg)

    def create_shield_icon(self):
        """创建盾牌图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <path d="M 32 4 L 56 16 L 56 32 C 56 48 32 60 32 60 C 32 60 8 48 8 32 L 8 16 Z" 
        fill="{self.colors['success']}"/>
  <path d="M 24 32 L 28 36 L 40 24" stroke="{self.colors['white']}" stroke-width="3" 
        fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>'''
        
        self.create_svg_icon('icon-shield.svg', svg)

    def create_speed_icon(self):
        """创建速度图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <path d="M 32 8 L 40 24 L 28 32 L 36 48 L 32 56 L 20 40 L 28 32 L 20 16 Z" 
        fill="{self.colors['warning']}"/>
</svg>'''
        
        self.create_svg_icon('icon-speed.svg', svg)

    def create_compatible_icon(self):
        """创建兼容性图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="32" cy="32" r="20" fill="{self.colors['info']}"/>
  <circle cx="32" cy="32" r="12" fill="{self.colors['white']}"/>
  <circle cx="32" cy="32" r="4" fill="{self.colors['info']}"/>
</svg>'''
        
        self.create_svg_icon('icon-compatible.svg', svg)

    def create_archive_icon(self):
        """创建压缩包图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="20" width="32" height="24" fill="{self.colors['warning']}" rx="2"/>
  <rect x="20" y="24" width="24" height="4" fill="{self.colors['dark']}"/>
  <rect x="20" y="32" width="24" height="4" fill="{self.colors['dark']}"/>
</svg>'''
        
        self.create_svg_icon('icon-archive.svg', svg)

    def create_video_icon(self):
        """创建视频图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="32" cy="32" r="20" fill="{self.colors['danger']}"/>
  <path d="M 24 20 L 24 44 L 44 32 Z" fill="{self.colors['white']}"/>
</svg>'''
        
        self.create_svg_icon('icon-video.svg', svg)

    def create_image_icon(self):
        """创建图片图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="20" width="32" height="24" fill="{self.colors['success']}" rx="2"/>
  <path d="M 16 44 L 24 32 L 32 40 L 40 28 L 48 36 L 48 44 Z" fill="{self.colors['white']}"/>
  <circle cx="40" cy="24" r="4" fill="{self.colors['warning']}"/>
</svg>'''
        
        self.create_svg_icon('icon-image.svg', svg)

    def create_batch_icon(self):
        """创建批量处理图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <rect x="12" y="16" width="16" height="20" fill="{self.colors['info']}" rx="2"/>
  <rect x="20" y="20" width="16" height="20" fill="{self.colors['info']}" rx="2"/>
  <rect x="28" y="24" width="16" height="20" fill="{self.colors['info']}" rx="2"/>
  <path d="M 24 16 L 28 16 L 28 20 L 24 16 Z" fill="{self.colors['dark']}"/>
  <path d="M 32 20 L 36 20 L 36 24 L 32 20 Z" fill="{self.colors['dark']}"/>
  <path d="M 40 24 L 44 24 L 44 28 L 40 24 Z" fill="{self.colors['dark']}"/>
</svg>'''
        
        self.create_svg_icon('icon-batch.svg', svg)

    def create_process_icon(self):
        """创建处理图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="32" cy="32" r="20" fill="{self.colors['primary']}"/>
  <circle cx="32" cy="32" r="12" fill="{self.colors['white']}"/>
  <path d="M 24 32 L 40 32 M 32 24 L 32 40" stroke="{self.colors['primary']}" stroke-width="2"/>
</svg>'''
        
        self.create_svg_icon('icon-process.svg', svg)

    def create_clear_icon(self):
        """创建清除图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="24" width="32" height="24" fill="{self.colors['danger']}" rx="2"/>
  <rect x="12" y="20" width="40" height="8" fill="{self.colors['dark']}" rx="2"/>
  <rect x="30" y="12" width="4" height="8" fill="{self.colors['dark']}"/>
</svg>'''
        
        self.create_svg_icon('icon-clear.svg', svg)

    def create_download_icon(self):
        """创建下载图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <path d="M 32 8 L 40 16 L 36 16 L 36 24 L 28 24 L 28 16 L 24 16 Z" 
        fill="{self.colors['success']}"/>
  <rect x="30" y="24" width="4" height="20" fill="{self.colors['success']}"/>
  <rect x="20" y="44" width="24" height="4" fill="{self.colors['success']}"/>
</svg>'''
        
        self.create_svg_icon('icon-download.svg', svg)

    def create_remove_icon(self):
        """创建删除图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <path d="M 20 20 L 44 44 M 44 20 L 20 44" stroke="{self.colors['danger']}" 
        stroke-width="4" stroke-linecap="round"/>
</svg>'''
        
        self.create_svg_icon('icon-remove.svg', svg)

    def create_upload_icon(self):
        """创建上传图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <path d="M 32 56 L 24 48 L 28 48 L 28 40 L 36 40 L 36 48 L 40 48 Z" 
        fill="{self.colors['primary']}"/>
  <rect x="30" y="40" width="4" height="20" fill="{self.colors['primary']}"/>
  <rect x="20" y="20" width="24" height="4" fill="{self.colors['primary']}"/>
</svg>'''
        
        self.create_svg_icon('icon-upload.svg', svg)

    def create_file_icon(self):
        """创建文件图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="20" width="32" height="24" fill="{self.colors['info']}" rx="2"/>
  <path d="M 40 20 L 48 20 L 48 28 L 40 20 Z" fill="{self.colors['dark']}"/>
</svg>'''
        
        self.create_svg_icon('icon-file.svg', svg)

    def create_success_icon(self):
        """创建成功图标"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="32" cy="32" r="20" fill="{self.colors['success']}"/>
  <path d="M 24 32 L 28 36 L 40 24" stroke="{self.colors['white']}" stroke-width="3" 
        fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>'''
        
        self.create_svg_icon('success-icon.svg', svg)

    def create_loading_spinner(self):
        """创建加载动画"""
        svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="32" cy="32" r="20" fill="none" stroke="{self.colors['light']}" stroke-width="4"/>
  <path d="M 32 12 A 20 20 0 0 1 52 32" fill="none" stroke="{self.colors['primary']}" 
        stroke-width="4" stroke-linecap="round"/>
</svg>'''
        
        self.create_svg_icon('loading-spinner.svg', svg)

    def generate_all_svg_icons(self):
        """生成所有SVG图标"""
        print("开始生成SVG图标...")
        print("=" * 50)
        
        try:
            # 生成Logo和Favicon
            self.create_logo_svg()
            self.create_favicon_svg()
            
            # 生成功能图标
            self.create_shield_icon()
            self.create_speed_icon()
            self.create_compatible_icon()
            self.create_archive_icon()
            self.create_video_icon()
            self.create_image_icon()
            self.create_batch_icon()
            self.create_process_icon()
            self.create_clear_icon()
            self.create_download_icon()
            self.create_remove_icon()
            self.create_upload_icon()
            self.create_file_icon()
            self.create_success_icon()
            self.create_loading_spinner()
            
            print("=" * 50)
            print("✓ 所有SVG图标生成完成!")
            
            # 生成资源清单
            self.generate_manifest()
            
        except Exception as e:
            print(f"✗ 生成SVG图标时出错: {e}")
            return False
        
        return True

    def generate_manifest(self):
        """生成资源清单"""
        manifest = {
            "generated_at": datetime.now().isoformat(),
            "total_files": 0,
            "files": []
        }
        
        if os.path.exists(self.output_dir):
            for filename in os.listdir(self.output_dir):
                if filename.endswith(('.svg', '.png', '.ico', '.jpg', '.jpeg')):
                    filepath = os.path.join(self.output_dir, filename)
                    file_size = os.path.getsize(filepath)
                    manifest["files"].append({
                        "filename": filename,
                        "size": file_size,
                        "type": "image"
                    })
                    manifest["total_files"] += 1
        
        manifest_path = os.path.join(self.output_dir, "manifest.json")
        with open(manifest_path, 'w', encoding='utf-8') as f:
            json.dump(manifest, f, indent=2, ensure_ascii=False)
        
        print(f"✓ 生成资源清单: manifest.json")

def main():
    """主函数"""
    print("简化版图片资源生成器")
    print("=" * 50)
    
    # 创建生成器
    generator = SimpleImageGenerator()
    
    # 生成所有SVG图标
    success = generator.generate_all_svg_icons()
    
    if success:
        print("\n🎉 SVG图标生成完成!")
        print("所有图标已保存到 images/ 目录")
        return True
    else:
        print("\n❌ SVG图标生成失败!")
        return False

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
