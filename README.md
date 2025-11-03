# 局域网视频通话系统 (LAN Video Call System)

一个基于 WebRTC 的实时视频监控系统，专为教师设计，用于在局域网（LAN）内连接和监控教室。本项目为教师和教室提供了简洁的、基于角色的界面，支持由教师单向发起呼叫，并由教室端自动、不可拒绝地接听。

## 功能特性

- **基于角色的界面**: 为“教师”和“教室”提供量身定制的独立用户体验。
- **教师仪表盘**: 实时查看所有在线教室的列表，并一键发起视频通话。
- **教室仪表盘**: 自动接听来自教师的来电。客户端无法拒绝或挂断通话，确保监控连接始终可用。
- **实时通信**: 使用 WebRTC API 实现高质量、低延迟的音视频流，建立直接的点对点连接。
- **教师通话控制**:
    - **静音/取消静音**: 通过切换麦克风状态来实现“喊话”或广播功能。
    - **挂断**: 结束当前视频通话会话。
- **教室显示控制**: 可以切换教师视频画面的可见性，允许教室在需要时专注于自己的摄像头视图。
- **响应式设计**: 使用 Tailwind CSS 构建的简洁直观的 UI，在不同屏幕尺寸上均有良好表现。
- **模拟信令服务器**: 内置一个模拟的内存信令服务器 (`SignalingService.ts`)，无需后端即可轻松进行本地测试和演示。

## 技术栈

- **前端**: React & TypeScript
- **样式**: Tailwind CSS
- **实时通信**: WebRTC API (浏览器原生)

## 项目结构

```
/
├── src/
│   ├── components/       # 可复用的 React 组件 (VideoPlayer, icons)
│   ├── pages/            # 主要应用视图 (Home, TeacherDashboard, StudentDashboard)
│   ├── services/         # 核心逻辑 (WebRTCClient, SignalingService)
│   ├── types.ts          # 共享的 TypeScript 类型定义
│   ├── App.tsx           # 包含角色路由的主组件
│   └── index.tsx         # 应用入口文件
├── index.html            # 主 HTML 文件
└── README.md             # 本文档
```

## 如何在本地运行

这是一个独立的前端应用程序，无需构建过程或安装软件包即可进行快速演示。

1.  **下载文件**: 将所有项目文件（`index.html`, `index.tsx`, `App.tsx` 等）放入同一个目录中。
2.  **启动本地服务器**: 你需要一个本地 Web 服务器来托管这些文件。
    - **使用 Python**: 如果你安装了 Python，请在项目目录中打开终端并运行：
      ```bash
      python3 -m http.server
      ```
    - **使用 Node.js**: 如果你有 Node.js，可以使用 `serve` 包：
      ```bash
      npx serve
      ```
3.  **在浏览器中打开**:
    - 打开两个独立的浏览器标签页或窗口，并访问本地服务器地址（例如 `http://localhost:8000` 或 `http://localhost:3000`）。
    - 在第一个标签页中，选择 **“我是教师 (I am a Teacher)”**，输入一个名字，然后点击“注册并开始 (Register and Start)”。
    - 在第二个标签页中，选择 **“我是教室 (I am a Classroom)”**，输入一个房间名，然后点击“注册并待命 (Register and Stand By)”。
4.  **发起通话**: 现在，教室应该会出现在教师的仪表盘上。教师可以点击教室的名称来发起视频通话。

## 工作原理

### 模拟信令 (Mock Signaling)

本应用通过一个完全在浏览器内存中运行的模拟信令服务 (`SignalingService.ts`) 来模拟客户端-服务器架构。这使得不同的浏览器标签页可以作为独立的客户端相互通信，以建立 WebRTC 连接。

### WebRTC 握手过程

1.  **注册 (Registration)**: 当用户注册时，他们会被添加到模拟服务器的客户端列表中。服务器随后向所有连接的客户端广播更新后的设备列表。
2.  **提议 (Offer)**: **教师**发起呼叫，创建一个 `RTCPeerConnection`，并通过信令服务向选定的教室发送一个会话描述`offer`。
3.  **应答 (Answer)**: **教室**接收到`offer`并自动创建自己的 `RTCPeerConnection`。它将教师的 `offer` 设置为远程描述，并生成一个`answer`。这个`answer`被发送回给教师。
4.  **ICE 候选者 (ICE Candidates)**: 两个客户端通过信令服务交换网络信息（ICE 候选者），以找到最佳的连接路径。
5.  **连接 (Connection)**: 一旦握手完成，一个直接的点对点连接就建立起来了，音视频流在两个客户端之间开始交换。

> **注意**: 在实际应用中，模拟的 `SignalingService.ts` 需要被替换为一个连接到持久化后端 WebSocket 服务器（例如，用 Node.js 和 `ws` 库构建的服务器）的客户端。
