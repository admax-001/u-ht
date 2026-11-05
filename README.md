# 后端模版

Orbit Admin Template，一套注重交互动效的管理后台界面模版，适合后台系统原型、前端模块展示和业务页面开发起点。

当前提供纯前端界面和本地演示数据，尚未接入真实后端、数据库或鉴权服务。

## 在线体验

**[立即打开在线演示 →](https://longgnc.github.io/orbit-admin-template/)**

默认账号 / 密码：`admin / admin`（已自动填入）。点击登录体验完整转场；进入「角色管理 → 溯源」体验权限星图，进入「字典管理」体验卡片展开。头像菜单可退出登录并重新体验转场。

在线演示托管于 GitHub Pages，数据仅保存在当前浏览器中，无需安装或连接后端。

## 功能

- 登录页：按钮收缩、成功勾选、粒子汇聚与工作台连续转场。
- 工作台：指标卡片、趋势图、环形刻度与操作轨迹。
- 权限星图：角色、用户、菜单关系下钻，连续选中高亮、路径流光与详情面板。
- 系统管理：用户、角色、菜单、部门、岗位、字典和参数配置。
- 卡片与抽屉：原位展开、平滑让位、可中断的展开/收起动画。
- 日志展示、命令搜索、深浅色切换和响应式布局。

## 界面与动效演示

以下截图与动图均来自项目实际运行。GIF 可直接预览；点击 MP4 链接可查看原尺寸演示。

### 登录页

按钮收缩为圆点，显示成功勾选，背景粒子汇成对勾后与工作台连续衔接。

![登录页截图](docs/media/login-page.jpg)

![登录转场动效演示](docs/media/login-demo.gif)

[查看登录转场 MP4](docs/media/login-demo.mp4)

### 权限星图

从权限全景下钻到角色，连续切换节点与关系详情，画布和连线保持在原位。

![权限星图截图](docs/media/permission-constellation.jpg)

![权限星图下钻与节点切换动效](docs/media/constellation-demo.gif)

[查看权限星图 MP4](docs/media/constellation-demo.mp4)

### 卡片展开

字典卡片展开为完整编辑区域，其他卡片平滑让位，再收起回到网格布局。

![字典卡片展开截图](docs/media/cards-expanded.jpg)

![字典卡片展开与收起动效](docs/media/cards-demo.gif)

[查看卡片展开 MP4](docs/media/cards-demo.mp4)

## 本地运行

需要 Node.js 20 或以上版本。项目无第三方运行依赖，无需安装依赖或构建。

```bash
npm start
```

打开 http://127.0.0.1:4178/ 。默认账号和密码均为 `admin`，登录表单默认已填入。

Windows 也可双击 `start-admin-demo.cmd` 启动，双击 `stop-admin-demo.cmd` 停止由启动器创建的服务。

## 验证

```bash
npm run check
```

启动项目后，打开 http://127.0.0.1:4178/motion-check.html ，点击“运行验证”，检查星图节点保留、快速连续点选、卡片动画中断与登录交接。运行时保持测试页面可见。

## 项目结构

```text
index.html          页面入口
styles.css          布局、主题与动画
app.js              页面、路由与本地交互
constellation.js    权限星图与连续运动
graph.js            组织图、刻度环与共用数据
server.mjs          本地静态文件服务器
motion-check.html   浏览器动效回归验证
docs/media/         README 截图、GIF 与 MP4 演示
```

## 开发说明

采用原生 HTML、CSS、JavaScript ES Modules 和 SVG，无需框架或构建工具。演示数据保存在浏览器 localStorage，登录状态根据“记住登录状态”选择持久或会话存储。

`server.mjs` 仅提供绑定 `127.0.0.1` 的静态文件服务。登录、权限、验证码及数据操作均用于界面演示；接入实际业务时需替换为服务端接口与鉴权逻辑。
