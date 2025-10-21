#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
文件伪装网站图片资源生成器
生成网站所需的所有图标和图片资源
"""

import os
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from datetime import datetime
import json

class ImageGenerator:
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
        
        # 渐变色彩
        self.gradients = {
            'primary': ['#667eea', '#764ba2'],
            'success': ['#28a745', '#20c997'],
            'warning': ['#ffc107', '#fd7e14'],
            'danger': ['#dc3545', '#e83e8c'],
            'info': ['#17a2b8', '#6f42c1']
        }

    def ensure_output_dir(self):
        """确保输出目录存在"""
        if not os.path.exists(self.output_dir):
            os.makedirs(self.output_dir)
            print(f"创建输出目录: {self.output_dir}")

    def hex_to_rgb(self, hex_color):
        """将十六进制颜色转换为RGB"""
        hex_color = hex_color.lstrip('#')
        return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

    def create_gradient_background(self, width, height, colors):
        """创建渐变背景"""
        image = Image.new('RGB', (width, height))
        draw = ImageDraw.Draw(image)
        
        # 创建水平渐变
        for x in range(width):
            ratio = x / width
            r = int(colors[0][0] * (1 - ratio) + colors[1][0] * ratio)
            g = int(colors[0][1] * (1 - ratio) + colors[1][1] * ratio)
            b = int(colors[0][2] * (1 - ratio) + colors[1][2] * ratio)
            draw.line([(x, 0), (x, height)], fill=(r, g, b))
        
        return image

    def create_logo(self):
        """创建网站Logo"""
        size = 200
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 创建渐变背景
        colors = [self.hex_to_rgb(self.colors['primary']), self.hex_to_rgb(self.colors['secondary'])]
        bg_image = self.create_gradient_background(size, size, colors)
        
        # 绘制圆形背景
        margin = 20
        draw.ellipse([margin, margin, size-margin, size-margin], fill=(255, 255, 255, 200))
        
        # 绘制文件图标
        icon_size = 80
        icon_x = (size - icon_size) // 2
        icon_y = (size - icon_size) // 2 - 10
        
        # 文件主体
        draw.rectangle([icon_x, icon_y, icon_x + icon_size, icon_y + icon_size * 0.8], 
                      fill=self.hex_to_rgb(self.colors['primary']))
        
        # 文件折角
        corner_size = 20
        draw.polygon([
            (icon_x + icon_size * 0.7, icon_y),
            (icon_x + icon_size, icon_y),
            (icon_x + icon_size, icon_y + corner_size)
        ], fill=self.hex_to_rgb(self.colors['secondary']))
        
        # 添加文字
        try:
            font = ImageFont.truetype("arial.ttf", 24)
        except:
            font = ImageFont.load_default()
        
        text = "伪装"
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        text_x = (size - text_width) // 2
        text_y = icon_y + icon_size + 10
        
        draw.text((text_x, text_y), text, fill=self.hex_to_rgb(self.colors['dark']), font=font)
        
        # 保存
        image.save(os.path.join(self.output_dir, 'logo.png'), 'PNG')
        print("✓ 生成Logo: logo.png")

    def create_favicon(self):
        """创建网站图标"""
        sizes = [16, 32, 48, 64, 128, 256]
        
        for size in sizes:
            image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
            draw = ImageDraw.Draw(image)
            
            # 绘制圆形背景
            margin = size // 10
            draw.ellipse([margin, margin, size-margin, size-margin], 
                        fill=self.hex_to_rgb(self.colors['primary']))
            
            # 绘制文件图标
            icon_size = size // 2
            icon_x = (size - icon_size) // 2
            icon_y = (size - icon_size) // 2
            
            draw.rectangle([icon_x, icon_y, icon_x + icon_size, icon_y + int(icon_size * 0.8)], 
                          fill=self.hex_to_rgb(self.colors['white']))
            
            # 文件折角
            corner_size = icon_size // 4
            draw.polygon([
                (icon_x + int(icon_size * 0.7), icon_y),
                (icon_x + icon_size, icon_y),
                (icon_x + icon_size, icon_y + corner_size)
            ], fill=self.hex_to_rgb(self.colors['secondary']))
            
            # 保存
            filename = f'favicon-{size}x{size}.png'
            image.save(os.path.join(self.output_dir, filename), 'PNG')
        
        # 创建ICO文件
        ico_image = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
        draw = ImageDraw.Draw(ico_image)
        
        draw.ellipse([2, 2, 30, 30], fill=self.hex_to_rgb(self.colors['primary']))
        
        icon_size = 16
        icon_x = 8
        icon_y = 8
        
        draw.rectangle([icon_x, icon_y, icon_x + icon_size, icon_y + int(icon_size * 0.8)], 
                      fill=self.hex_to_rgb(self.colors['white']))
        
        draw.polygon([
            (icon_x + int(icon_size * 0.7), icon_y),
            (icon_x + icon_size, icon_y),
            (icon_x + icon_size, icon_y + 4)
        ], fill=self.hex_to_rgb(self.colors['secondary']))
        
        ico_image.save(os.path.join(self.output_dir, 'favicon.ico'), 'ICO')
        print("✓ 生成Favicon: favicon.ico")

    def create_icons(self):
        """创建各种功能图标"""
        icons = {
            'icon-shield.png': self.create_shield_icon,
            'icon-speed.png': self.create_speed_icon,
            'icon-compatible.png': self.create_compatible_icon,
            'icon-archive.png': self.create_archive_icon,
            'icon-video.png': self.create_video_icon,
            'icon-image.png': self.create_image_icon,
            'icon-batch.png': self.create_batch_icon,
            'icon-process.png': self.create_process_icon,
            'icon-clear.png': self.create_clear_icon,
            'icon-download.png': self.create_download_icon,
            'icon-remove.png': self.create_remove_icon,
            'icon-upload.png': self.create_upload_icon,
            'icon-file.png': self.create_file_icon,
            'success-icon.png': self.create_success_icon,
            'loading-spinner.png': self.create_loading_spinner
        }
        
        for filename, create_func in icons.items():
            try:
                create_func(filename)
                print(f"✓ 生成图标: {filename}")
            except Exception as e:
                print(f"✗ 生成图标失败 {filename}: {e}")

    def create_shield_icon(self, filename):
        """创建盾牌图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制盾牌
        shield_points = [
            (size//2, 5),
            (size-5, size//3),
            (size-5, size*2//3),
            (size//2, size-5),
            (5, size*2//3),
            (5, size//3)
        ]
        draw.polygon(shield_points, fill=self.hex_to_rgb(self.colors['success']))
        
        # 绘制对勾
        check_points = [
            (size//2-8, size//2),
            (size//2-2, size//2+6),
            (size//2+8, size//2-6)
        ]
        draw.line(check_points, fill=self.hex_to_rgb(self.colors['white']), width=3)
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_speed_icon(self, filename):
        """创建速度图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制闪电
        lightning_points = [
            (size//2, 5),
            (size//2+8, size//2-5),
            (size//2-5, size//2),
            (size//2+5, size-5)
        ]
        draw.polygon(lightning_points, fill=self.hex_to_rgb(self.colors['warning']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_compatible_icon(self, filename):
        """创建兼容性图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制齿轮
        center = (size//2, size//2)
        radius = size//3
        
        # 外圆
        draw.ellipse([center[0]-radius, center[1]-radius, center[0]+radius, center[1]+radius], 
                    fill=self.hex_to_rgb(self.colors['info']))
        
        # 内圆
        inner_radius = radius//2
        draw.ellipse([center[0]-inner_radius, center[1]-inner_radius, center[0]+inner_radius, center[1]+inner_radius], 
                    fill=self.hex_to_rgb(self.colors['white']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_archive_icon(self, filename):
        """创建压缩包图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制压缩包
        x, y = size//4, size//4
        width, height = size//2, size//2
        
        draw.rectangle([x, y, x+width, y+height], fill=self.hex_to_rgb(self.colors['warning']))
        
        # 添加带子
        draw.rectangle([x+5, y+5, x+width-5, y+15], fill=self.hex_to_rgb(self.colors['dark']))
        draw.rectangle([x+5, y+25, x+width-5, y+35], fill=self.hex_to_rgb(self.colors['dark']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_video_icon(self, filename):
        """创建视频图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制播放按钮
        center = (size//2, size//2)
        radius = size//3
        
        draw.ellipse([center[0]-radius, center[1]-radius, center[0]+radius, center[1]+radius], 
                    fill=self.hex_to_rgb(self.colors['danger']))
        
        # 绘制三角形
        triangle_points = [
            (center[0]-radius//2, center[1]-radius//2),
            (center[0]-radius//2, center[1]+radius//2),
            (center[0]+radius//2, center[1])
        ]
        draw.polygon(triangle_points, fill=self.hex_to_rgb(self.colors['white']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_image_icon(self, filename):
        """创建图片图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制图片框架
        x, y = size//4, size//4
        width, height = size//2, size//2
        
        draw.rectangle([x, y, x+width, y+height], fill=self.hex_to_rgb(self.colors['success']))
        
        # 添加山峰
        mountain_points = [
            (x, y+height),
            (x+width//3, y+height//2),
            (x+width*2//3, y+height*3//4),
            (x+width, y+height)
        ]
        draw.polygon(mountain_points, fill=self.hex_to_rgb(self.colors['white']))
        
        # 添加太阳
        sun_center = (x+width*3//4, y+height//4)
        sun_radius = 8
        draw.ellipse([sun_center[0]-sun_radius, sun_center[1]-sun_radius, 
                     sun_center[0]+sun_radius, sun_center[1]+sun_radius], 
                    fill=self.hex_to_rgb(self.colors['warning']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_batch_icon(self, filename):
        """创建批量处理图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制多个文件
        for i in range(3):
            x = size//4 + i*8
            y = size//4 + i*5
            width = size//3
            height = size//2
            
            draw.rectangle([x, y, x+width, y+height], fill=self.hex_to_rgb(self.colors['info']))
            
            # 添加折角
            draw.polygon([
                (x+width*3//4, y),
                (x+width, y),
                (x+width, y+height//4)
            ], fill=self.hex_to_rgb(self.colors['dark']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_process_icon(self, filename):
        """创建处理图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制齿轮
        center = (size//2, size//2)
        radius = size//3
        
        # 外圆
        draw.ellipse([center[0]-radius, center[1]-radius, center[0]+radius, center[1]+radius], 
                    fill=self.hex_to_rgb(self.colors['primary']))
        
        # 内圆
        inner_radius = radius//2
        draw.ellipse([center[0]-inner_radius, center[1]-inner_radius, center[0]+inner_radius, center[1]+inner_radius], 
                    fill=self.hex_to_rgb(self.colors['white']))
        
        # 添加箭头
        arrow_points = [
            (center[0]-8, center[1]),
            (center[0]+8, center[1]),
            (center[0]+4, center[1]-4),
            (center[0]+8, center[1]),
            (center[0]+4, center[1]+4)
        ]
        draw.polygon(arrow_points, fill=self.hex_to_rgb(self.colors['primary']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_clear_icon(self, filename):
        """创建清除图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制垃圾桶
        x, y = size//4, size//4
        width, height = size//2, size//2
        
        draw.rectangle([x, y+height//4, x+width, y+height], fill=self.hex_to_rgb(self.colors['danger']))
        
        # 添加盖子
        draw.rectangle([x-width//8, y+height//4, x+width+width//8, y+height//2], 
                      fill=self.hex_to_rgb(self.colors['dark']))
        
        # 添加把手
        draw.rectangle([x+width//2-2, y, x+width//2+2, y+height//4], 
                      fill=self.hex_to_rgb(self.colors['dark']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_download_icon(self, filename):
        """创建下载图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制下载箭头
        center = (size//2, size//2)
        
        # 箭头主体
        arrow_points = [
            (center[0], center[1]-size//3),
            (center[0]-size//6, center[1]),
            (center[0]+size//6, center[1])
        ]
        draw.polygon(arrow_points, fill=self.hex_to_rgb(self.colors['success']))
        
        # 箭头杆
        draw.rectangle([center[0]-2, center[1], center[0]+2, center[1]+size//3], 
                      fill=self.hex_to_rgb(self.colors['success']))
        
        # 底部横线
        draw.rectangle([center[0]-size//4, center[1]+size//3, center[0]+size//4, center[1]+size//3+4], 
                      fill=self.hex_to_rgb(self.colors['success']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_remove_icon(self, filename):
        """创建删除图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制X
        center = (size//2, size//2)
        line_length = size//3
        
        # 第一条线
        draw.line([(center[0]-line_length//2, center[1]-line_length//2), 
                  (center[0]+line_length//2, center[1]+line_length//2)], 
                 fill=self.hex_to_rgb(self.colors['danger']), width=4)
        
        # 第二条线
        draw.line([(center[0]+line_length//2, center[1]-line_length//2), 
                  (center[0]-line_length//2, center[1]+line_length//2)], 
                 fill=self.hex_to_rgb(self.colors['danger']), width=4)
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_upload_icon(self, filename):
        """创建上传图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制上传箭头
        center = (size//2, size//2)
        
        # 箭头主体
        arrow_points = [
            (center[0], center[1]+size//3),
            (center[0]-size//6, center[1]),
            (center[0]+size//6, center[1])
        ]
        draw.polygon(arrow_points, fill=self.hex_to_rgb(self.colors['primary']))
        
        # 箭头杆
        draw.rectangle([center[0]-2, center[1]-size//3, center[0]+2, center[1]], 
                      fill=self.hex_to_rgb(self.colors['primary']))
        
        # 顶部横线
        draw.rectangle([center[0]-size//4, center[1]-size//3, center[0]+size//4, center[1]-size//3+4], 
                      fill=self.hex_to_rgb(self.colors['primary']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_file_icon(self, filename):
        """创建文件图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制文件
        x, y = size//4, size//4
        width, height = size//2, size//2
        
        draw.rectangle([x, y, x+width, y+height], fill=self.hex_to_rgb(self.colors['info']))
        
        # 添加折角
        draw.polygon([
            (x+width*3//4, y),
            (x+width, y),
            (x+width, y+height//4)
        ], fill=self.hex_to_rgb(self.colors['dark']))
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_success_icon(self, filename):
        """创建成功图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制圆形背景
        center = (size//2, size//2)
        radius = size//3
        
        draw.ellipse([center[0]-radius, center[1]-radius, center[0]+radius, center[1]+radius], 
                    fill=self.hex_to_rgb(self.colors['success']))
        
        # 绘制对勾
        check_points = [
            (center[0]-radius//2, center[1]),
            (center[0]-radius//4, center[1]+radius//3),
            (center[0]+radius//2, center[1]-radius//3)
        ]
        draw.line(check_points, fill=self.hex_to_rgb(self.colors['white']), width=4)
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_loading_spinner(self, filename):
        """创建加载动画"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制圆形进度条
        center = (size//2, size//2)
        radius = size//3
        
        # 外圆
        draw.ellipse([center[0]-radius, center[1]-radius, center[0]+radius, center[1]+radius], 
                    fill=self.hex_to_rgb(self.colors['light']))
        
        # 进度弧
        draw.arc([center[0]-radius, center[1]-radius, center[0]+radius, center[1]+radius], 
                0, 270, fill=self.hex_to_rgb(self.colors['primary']), width=4)
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_background_images(self):
        """创建背景图片"""
        backgrounds = {
            'hero-bg.png': (1920, 1080),
            'section-bg.png': (1200, 800),
            'card-bg.png': (400, 300)
        }
        
        for filename, (width, height) in backgrounds.items():
            # 创建渐变背景
            colors = [self.hex_to_rgb(self.colors['primary']), self.hex_to_rgb(self.colors['secondary'])]
            image = self.create_gradient_background(width, height, colors)
            
            # 添加装饰性元素
            draw = ImageDraw.Draw(image)
            
            # 添加圆形装饰
            for i in range(20):
                x = np.random.randint(0, width)
                y = np.random.randint(0, height)
                radius = np.random.randint(20, 100)
                alpha = np.random.randint(50, 150)
                color = (*self.hex_to_rgb(self.colors['white']), alpha)
                
                # 创建临时图像用于绘制半透明圆形
                temp_image = Image.new('RGBA', (width, height), (0, 0, 0, 0))
                temp_draw = ImageDraw.Draw(temp_image)
                temp_draw.ellipse([x-radius, y-radius, x+radius, y+radius], fill=color)
                
                # 合并图像
                image = Image.alpha_composite(image.convert('RGBA'), temp_image)
            
            image.save(os.path.join(self.output_dir, filename), 'PNG')
            print(f"✓ 生成背景: {filename}")

    def create_placeholder_images(self):
        """创建占位图片"""
        placeholders = {
            'placeholder-archive.png': self.create_archive_placeholder,
            'placeholder-video.png': self.create_video_placeholder,
            'placeholder-image.png': self.create_image_placeholder
        }
        
        for filename, create_func in placeholders.items():
            try:
                create_func(filename)
                print(f"✓ 生成占位图: {filename}")
            except Exception as e:
                print(f"✗ 生成占位图失败 {filename}: {e}")

    def create_archive_placeholder(self, filename):
        """创建压缩包占位图"""
        size = 200
        image = Image.new('RGB', (size, size), self.hex_to_rgb(self.colors['light']))
        draw = ImageDraw.Draw(image)
        
        # 绘制压缩包
        x, y = size//4, size//4
        width, height = size//2, size//2
        
        draw.rectangle([x, y, x+width, y+height], fill=self.hex_to_rgb(self.colors['warning']))
        
        # 添加带子
        draw.rectangle([x+5, y+5, x+width-5, y+15], fill=self.hex_to_rgb(self.colors['dark']))
        draw.rectangle([x+5, y+25, x+width-5, y+35], fill=self.hex_to_rgb(self.colors['dark']))
        
        # 添加文字
        try:
            font = ImageFont.truetype("arial.ttf", 16)
        except:
            font = ImageFont.load_default()
        
        text = "压缩包"
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_x = (size - text_width) // 2
        text_y = y + height + 10
        
        draw.text((text_x, text_y), text, fill=self.hex_to_rgb(self.colors['dark']), font=font)
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_video_placeholder(self, filename):
        """创建视频占位图"""
        size = 200
        image = Image.new('RGB', (size, size), self.hex_to_rgb(self.colors['light']))
        draw = ImageDraw.Draw(image)
        
        # 绘制视频框架
        x, y = size//4, size//4
        width, height = size//2, size//2
        
        draw.rectangle([x, y, x+width, y+height], fill=self.hex_to_rgb(self.colors['danger']))
        
        # 绘制播放按钮
        center = (x+width//2, y+height//2)
        radius = min(width, height)//4
        
        draw.ellipse([center[0]-radius, center[1]-radius, center[0]+radius, center[1]+radius], 
                    fill=self.hex_to_rgb(self.colors['white']))
        
        # 绘制三角形
        triangle_points = [
            (center[0]-radius//2, center[1]-radius//2),
            (center[0]-radius//2, center[1]+radius//2),
            (center[0]+radius//2, center[1])
        ]
        draw.polygon(triangle_points, fill=self.hex_to_rgb(self.colors['danger']))
        
        # 添加文字
        try:
            font = ImageFont.truetype("arial.ttf", 16)
        except:
            font = ImageFont.load_default()
        
        text = "视频文件"
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_x = (size - text_width) // 2
        text_y = y + height + 10
        
        draw.text((text_x, text_y), text, fill=self.hex_to_rgb(self.colors['dark']), font=font)
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def create_image_placeholder(self, filename):
        """创建图片占位图"""
        size = 200
        image = Image.new('RGB', (size, size), self.hex_to_rgb(self.colors['light']))
        draw = ImageDraw.Draw(image)
        
        # 绘制图片框架
        x, y = size//4, size//4
        width, height = size//2, size//2
        
        draw.rectangle([x, y, x+width, y+height], fill=self.hex_to_rgb(self.colors['success']))
        
        # 添加山峰
        mountain_points = [
            (x, y+height),
            (x+width//3, y+height//2),
            (x+width*2//3, y+height*3//4),
            (x+width, y+height)
        ]
        draw.polygon(mountain_points, fill=self.hex_to_rgb(self.colors['white']))
        
        # 添加太阳
        sun_center = (x+width*3//4, y+height//4)
        sun_radius = 12
        draw.ellipse([sun_center[0]-sun_radius, sun_center[1]-sun_radius, 
                     sun_center[0]+sun_radius, sun_center[1]+sun_radius], 
                    fill=self.hex_to_rgb(self.colors['warning']))
        
        # 添加文字
        try:
            font = ImageFont.truetype("arial.ttf", 16)
        except:
            font = ImageFont.load_default()
        
        text = "图片文件"
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_x = (size - text_width) // 2
        text_y = y + height + 10
        
        draw.text((text_x, text_y), text, fill=self.hex_to_rgb(self.colors['dark']), font=font)
        
        image.save(os.path.join(self.output_dir, filename), 'PNG')

    def generate_all_images(self):
        """生成所有图片"""
        print("开始生成图片资源...")
        print("=" * 50)
        
        try:
            # 生成Logo和Favicon
            self.create_logo()
            self.create_favicon()
            
            # 生成图标
            self.create_icons()
            
            # 生成背景图片
            self.create_background_images()
            
            # 生成占位图片
            self.create_placeholder_images()
            
            print("=" * 50)
            print("✓ 所有图片资源生成完成!")
            
            # 生成资源清单
            self.generate_manifest()
            
        except Exception as e:
            print(f"✗ 生成图片资源时出错: {e}")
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
                if filename.endswith(('.png', '.ico', '.jpg', '.jpeg')):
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
    print("文件伪装网站图片资源生成器")
    print("=" * 50)
    
    # 检查依赖
    try:
        import PIL
        import numpy as np
        print("✓ 依赖检查通过")
    except ImportError as e:
        print(f"✗ 缺少依赖: {e}")
        print("请安装所需依赖: pip install Pillow numpy")
        return False
    
    # 创建生成器
    generator = ImageGenerator()
    
    # 生成所有图片
    success = generator.generate_all_images()
    
    if success:
        print("\n🎉 图片资源生成完成!")
        print("所有图片已保存到 images/ 目录")
        return True
    else:
        print("\n❌ 图片资源生成失败!")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
