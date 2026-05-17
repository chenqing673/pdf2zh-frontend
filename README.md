# PDF转中文工具

一个基于Node.js的前端网页应用，用于上传PDF文件并执行 `pdf2zh --ocr-workaround` 命令进行转换。

## 功能特点

- 📁 支持点击或拖拽上传PDF文件
- 📍 自动获取文件的绝对路径（包含文件名）
- 🚀 一键执行 `pdf2zh --ocr-workaround` 命令
- ⚡ **实时显示命令行输出** - 边执行边显示，无需等待全部完成
- 📊 自动提取并显示输出文件路径（Mono PDF 和 Dual PDF）
- 🌐 服务启动后自动打开浏览器

## 环境要求

- Node.js (v14+)
- npm 或 yarn
- 已安装 `pdf2zh` 命令行工具

## 安装步骤

1. **进入项目目录**
```bash
cd pdf2zh
```

2. **安装依赖**
```bash
npm install
```

## 启动服务

```bash
npm start
```

服务启动后，会自动打开浏览器访问 http://localhost:3000

## 使用方法

1. **打开网页**
   - 服务启动后会自动打开浏览器访问 http://localhost:3000

2. **上传文件**
   - 点击上传区域或拖拽PDF文件到指定区域
   - 系统会自动上传文件并获取绝对路径

3. **执行命令**
   - 点击「执行转换命令」按钮
   - 系统会执行 `pdf2zh --ocr-workaround "文件绝对路径"` 命令
   - **命令输出会实时显示**，无需等待全部完成

4. **查看结果**
   - 命令执行过程中实时显示输出内容
   - 命令执行成功会显示 `Mono PDF` 和 `Dual PDF` 的文件路径
   - 命令执行失败会显示错误信息

## 项目结构

```
pdf2zh/
├── public/
│   └── index.html      # 前端页面（实时输出、路径显示）
├── uploads/            # 上传文件存放目录
├── server.js           # 后端服务器（SSE实时流、路径提取）
├── package.json        # 项目配置
└── README.md           # 说明文档
```

## API接口

### POST /upload
上传PDF文件并返回绝对路径

### GET /execute?path=文件路径
执行 pdf2zh 转换命令（Server-Sent Events 实时输出）

## 注意事项

- 确保系统已安装 `pdf2zh` 命令行工具
- 仅支持PDF格式文件
- 上传的文件会保存在 `uploads/` 目录下
- 输出文件会保存在项目根目录下，文件名格式：`原文件名.zh.mono.pdf` 和 `原文件名.zh.dual.pdf`

## 技术特性

- **实时输出**：使用 Server-Sent Events (SSE) 实现命令行输出的实时推送
- **路径提取**：自动从命令输出中提取 `Mono PDF:` 和 `Dual PDF:` 后面的文件路径
- **自动打开浏览器**：服务启动后自动调用系统默认浏览器