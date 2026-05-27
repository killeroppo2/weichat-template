# 通用微信小程序云开发模板

这是一个清理过的微信小程序模板，保留了云开发能力接入所需的最小骨架，去掉了品牌徽章、AI 规则包和与业务无关的展示内容，适合作为后续项目的标准起点。

## 模板目标

- 保留小程序原生开发的最小可运行结构
- 保留云开发初始化和云函数调用示例
- 提供统一配置入口，避免把环境 ID 写死在业务页面
- 提供可直接替换的首页占位和基础全局样式

## 已做的清理

- 删除根目录中与小程序运行无关的 AI 工具规则、编辑器配置和品牌文档
- 删除首页中的 CloudBase 品牌展示和跳转逻辑
- 删除无关的全局样式残留，改为通用样式 token
- 去掉旧版 `getUserInfo` 授权示例，避免把过时逻辑带进新项目

## 当前目录结构

```text
.
├── cloudfunctions/
│   ├── getOpenId/
│   │   ├── index.js
│   │   └── package.json
│   └── getOrderStats/
│       ├── index.js
│       └── package.json
├── miniprogram/
│   ├── app.js
│   ├── app.json
│   ├── app.wxss
│   ├── custom-tab-bar/
│   │   ├── index.js
│   │   ├── index.json
│   │   ├── index.wxml
│   │   └── index.wxss
│   ├── behaviors/
│   │   ├── auth-guard.js
│   │   ├── form-page.js
│   │   ├── list-page.js
│   │   └── page-status.js
│   ├── components/
│   │   ├── .gitkeep
│   │   ├── app-card/
│   │   ├── app-empty/
│   │   ├── app-filter-bar/
│   │   ├── app-search/
│   │   ├── app-upload/
│   │   └── app-status/
│   │       ├── index.js
│   │       ├── index.json
│   │       ├── index.wxml
│   │       └── index.wxss
│   ├── config/
│   │   ├── env.js
│   │   └── index.js
│   ├── constants/
│   │   ├── auth.js
│   │   ├── api.js
│   │   ├── routes.js
│   │   └── storage.js
│   ├── images/
│   │   └── .gitkeep
│   ├── pages/
│   │   ├── dashboard/
│   │   │   ├── index.js
│   │   │   ├── index.json
│   │   │   ├── index.wxml
│   │   │   └── index.wxss
│   │   ├── error/
│   │   │   ├── index.js
│   │   │   ├── index.json
│   │   │   ├── index.wxml
│   │   │   └── index.wxss
│   │   ├── index/
│   │   │   ├── index.js
│   │   │   ├── index.json
│   │   │   ├── index.wxml
│   │   │   └── index.wxss
│   │   ├── login/
│   │   │   ├── index.js
│   │   │   ├── index.json
│   │   │   ├── index.wxml
│   │   │   └── index.wxss
│   │   ├── network/
│   │   │   ├── index.js
│   │   │   ├── index.json
│   │   │   ├── index.wxml
│   │   │   └── index.wxss
│   │   ├── order-detail/
│   │   │   ├── index.js
│   │   │   ├── index.json
│   │   │   ├── index.wxml
│   │   │   └── index.wxss
│   │   ├── order-edit/
│   │   │   ├── index.js
│   │   │   ├── index.json
│   │   │   ├── index.wxml
│   │   │   └── index.wxss
│   │   ├── order-form/
│   │   │   ├── index.js
│   │   │   ├── index.json
│   │   │   ├── index.wxml
│   │   │   └── index.wxss
│   │   ├── order-list/
│   │   │   ├── index.js
│   │   │   ├── index.json
│   │   │   ├── index.wxml
│   │   │   └── index.wxss
│   │   └── profile/
│   │       ├── index.js
│   │       ├── index.json
│   │       ├── index.wxml
│   │       └── index.wxss
│   ├── services/
│   │   ├── api/
│   │   │   └── order.js
│   │   ├── index.js
│   │   ├── mock/
│   │   │   └── order.js
│   │   ├── user.js
│   │   └── modules/
│   │       ├── example.js
│   │       └── order.js
│   ├── mock/
│   │   └── fixtures/
│   │       └── orders.js
│   ├── store/
│   │   ├── actions.js
│   │   └── index.js
│   ├── utils/
│   │   ├── auth.js
│   │   ├── cloud.js
│   │   ├── feedback.js
│   │   ├── form.js
│   │   ├── list.js
│   │   ├── logger.js
│   │   ├── request.js
│   │   ├── router.js
│   │   ├── storage.js
│   │   ├── track.js
│   │   └── upload.js
│   └── sitemap.json
├── package.json
├── .editorconfig
├── .gitignore
├── docs/
│   ├── migration-checklist.md
│   └── template-guide.md
├── project.config.json
├── project.private.config.json
├── scripts/
│   ├── new-module.js
│   └── new-page.js
└── templates/
    ├── modules/
    │   └── module.js.tpl
    └── pages/
        ├── basic/
        ├── form/
        └── list/
```

## 快速开始

### 1. 导入项目

使用微信开发者工具打开当前目录。

### 2. 配置云开发环境

编辑 `miniprogram/config/env.js`：

```javascript
develop: {
  cloudEnvId: 'your-cloud-env-id',
  apiBaseUrl: ''
}
```

按需要分别配置 `develop`、`trial`、`release` 三套环境。

### 3. 部署示例云函数

在微信开发者工具中上传并部署 `cloudfunctions/getOpenId`。

这个函数用于验证：

- 小程序端是否成功初始化 `wx.cloud`
- 当前环境是否可调用云函数
- 当前登录用户是否能正常拿到 `openid`

### 4. 启动业务开发

建议从这几个位置开始扩展：

- `miniprogram/pages/`：新增业务页面
- `miniprogram/components/`：新增通用组件
- `miniprogram/services/`：按模块拆分接口调用
- `miniprogram/constants/`：统一维护常量和枚举
- `miniprogram/store/`：维护全局共享状态
- `miniprogram/behaviors/`：复用页面状态和通用逻辑
- `miniprogram/utils/`：封装请求、路由、存储、格式化能力
- `cloudfunctions/`：新增服务端逻辑

## 模板里的基础设施

### `miniprogram/config/index.js`

统一维护：

- 小程序名称
- 项目描述
- 当前运行环境解析结果
- 默认云函数名
- 接口基础配置
- 功能开关配置

### `miniprogram/config/env.js`

维护多环境配置：

- `develop`
- `trial`
- `release`

模板会根据 `wx.getAccountInfoSync().miniProgram.envVersion` 自动选择当前配置。

当前 `config/index.js` 还内置了两个常用功能开关：

- `features.orderDataSource`
  可选 `mock` / `api`
- `features.uploadProvider`
  可选 `mock` / `cloud`

### `miniprogram/utils/cloud.js`

统一封装：

- 云开发初始化
- 环境 ID 解析
- 云函数调用入口

这样后续页面不需要直接散落地写 `wx.cloud.init()`。

### `miniprogram/utils/request.js`

提供 Promise 风格的 `wx.request` 封装，适合后续继续补：

- 统一 Base URL
- token 注入
- 全局错误处理
- 接口模块拆分
- `401` 自动跳转登录
- 统一 `code/message/data` 响应结构

### `miniprogram/utils/router.js`

统一封装页面跳转：

- `navigateTo`
- `redirectTo`
- `reLaunch`
- `navigateBack`

避免在页面里散落拼接 query 字符串。

### `miniprogram/utils/auth.js`

提供鉴权辅助能力：

- 判断当前是否存在有效会话
- 在缺少会话时跳转到登录页

适合后续给需要鉴权的页面加统一入口。

### `miniprogram/utils/storage.js`

提供最基础的本地缓存读写能力，方便做：

- token 缓存
- 用户信息缓存
- 页面轻量状态持久化

### `miniprogram/store/index.js`

提供轻量全局状态能力：

- 共享 `userSession`
- 订阅状态变化
- 页面间同步基础数据

适合作为没有引入第三方状态管理前的默认方案。

### `miniprogram/store/actions.js`

把异步业务动作集中管理：

- 初始化会话
- 刷新会话
- 退出登录

避免页面直接散落调用 service 和 store。

### `miniprogram/behaviors/page-status.js`

复用页面通用状态逻辑：

- `loading`
- `errorMessage`
- `emptyMessage`

适合减少各个页面重复写状态字段和状态切换方法。

### `miniprogram/behaviors/auth-guard.js`

提供页面级鉴权守卫：

- 检查当前会话是否存在
- 缺少会话时跳转登录页
- 支持记录回跳目标

### `miniprogram/behaviors/list-page.js`

复用列表页基础状态：

- `list`
- `pagination`
- `refreshing`

并提供列表重置、追加、刷新状态切换等通用方法。

### `miniprogram/behaviors/form-page.js`

复用表单页基础能力：

- `form`
- `formRules`
- `validateForm`
- `setFormValue`

### `miniprogram/components/app-status`

通用状态展示组件，用于统一渲染：

- 加载中
- 错误提示
- 空状态提示

### `miniprogram/components/app-search`

通用搜索输入组件，适合列表页关键词检索。

### `miniprogram/components/app-empty`

通用空状态组件，适合无数据、筛选无结果等场景。

### `miniprogram/components/app-card`

通用卡片容器组件，适合列表项和信息块展示。

### `miniprogram/components/app-filter-bar`

通用筛选栏组件，适合状态筛选、分类切换等场景。

### `miniprogram/components/app-upload`

通用上传入口组件，适合作为图片/附件上传的起点。

### `miniprogram/utils/feedback.js`

统一封装：

- 成功提示
- 错误提示
- loading
- confirm 对话框

### `miniprogram/utils/logger.js`

统一日志入口，方便后续替换成远端日志上报。

### `miniprogram/utils/track.js`

统一埋点入口，当前默认输出到日志层。

### `miniprogram/utils/list.js`

提供分页参数和列表响应的轻量标准化工具。

### `miniprogram/utils/form.js`

提供表单字段提取和字符串裁剪等基础工具。

### `miniprogram/utils/upload.js`

提供上传流程的轻量封装。当前示例内置 mock 上传，可直接替换成云存储或后端上传实现。

### `miniprogram/utils/permission.js`

提供轻量权限判断能力，适合作为页面按钮显隐和动作矩阵的基础。

### `miniprogram/services/user.js`

封装用户会话逻辑：

- 调用云函数获取身份信息
- 缓存用户会话
- 强制刷新会话
- 清除本地会话

### `miniprogram/services/modules/example.js`

演示按业务域拆分接口模块的方式，后续你可以继续扩展：

- `services/modules/order.js`
- `services/modules/product.js`
- `services/modules/account.js`

### `miniprogram/services/modules/order.js`

这是一个内置的演示业务模块，配套：

- `pages/order-list/`
- `pages/order-detail/`
- `pages/order-edit/`
- `pages/order-form/`

用于展示列表页、搜索、筛选、空态、详情、编辑、上传、状态流转和表单提交流程。

### `miniprogram/services/mock/order.js`

mock 订单服务实现，适合本地开发和页面联调阶段使用。

### `miniprogram/services/api/order.js`

真实接口适配层，适合联调和上线环境使用。

### `miniprogram/mock/fixtures/orders.js`

独立 mock fixtures，方便团队统一维护演示数据，而不是把 mock 数据散落在 service 逻辑中。

## 登录流骨架

模板已经内置一个最小登录页骨架，默认用云函数返回的会话结果模拟登录成功，方便你后续替换成真实登录流程。

当前登录相关能力包括：

- 登录页骨架 `miniprogram/pages/login/`
- `store/actions.js` 统一管理登录态动作
- 请求层通过 `withAuth` 自动附加鉴权头
- 接口返回 `401` 时自动跳到登录页
- 登录后根据 `redirect` 回跳目标页面

## 工作台与导航

模板已经内置：

- 业务工作台首页 `miniprogram/pages/dashboard/`
- 自定义 tabBar `miniprogram/custom-tab-bar/`
- “我的”页作为 tab 页之一
- 开发说明页 `miniprogram/pages/index/` 作为非 tab 辅助入口
- 订单演示页 `miniprogram/pages/order-list/` / `order-form/`
- 订单详情/编辑页 `miniprogram/pages/order-detail/` / `order-edit/`
- 错误页 / 网络页 `miniprogram/pages/error/` / `network/`

推荐做法：

- `dashboard` 作为真实业务首页
- `profile` 放账号、设置、帮助等内容
- `index` 只保留给开发/模板说明，或后续直接删除

## 演示业务模块

模板现在内置了一个轻量“订单”演示模块，主要用于说明后续真实业务应该怎么组织：

- `services/modules/order.js`
- `pages/order-list/`
- `pages/order-form/`

它覆盖了这些常见场景：

- 列表页搜索
- 状态筛选
- 下拉刷新
- 触底分页
- 空态展示
- 详情展示
- 编辑页
- 附件上传示例
- 新建表单
- 防重复提交
- 权限点判断
- 状态动作矩阵

## mock / API 切换

订单模块现在支持通过配置切换数据源：

- `features.orderDataSource = 'mock'`
  使用本地 mock 数据
- `features.orderDataSource = 'api'`
  使用 `miniprogram/services/api/order.js`

推荐做法：

- 开发初期先走 `mock`
- 联调阶段切到 `api`
- 页面层不要关心具体数据源

## 云函数示例

模板现在内置两个云函数示例：

- `getOpenId`
  用于获取当前小程序用户身份
- `getOrderStats`
  用于给工作台首页展示订单统计

其中 `dashboard` 页已经接入 `getOrderStats`，方便你替换成真实统计逻辑。

## 错误页与网络页

模板补了两个基础异常页面：

- `pages/error/`
- `pages/network/`

推荐做法：

- 权限错误或页面级异常跳 `error`
- 网络异常跳 `network`
- 不要把所有异常都只用 toast 处理

## 上传适配

上传流程现在也支持配置切换：

- `features.uploadProvider = 'mock'`
  仅返回本地临时结果
- `features.uploadProvider = 'cloud'`
  使用 `wx.cloud.uploadFile`

如果后续要改成你自己的上传网关，优先替换 `miniprogram/utils/upload.js`。

这个模块是 mock 数据实现，你可以直接按相同结构替换成真实接口。

## API 响应规范

模板请求层默认按下面的结构理解接口响应：

```json
{
  "code": 0,
  "message": "",
  "data": {}
}
```

约定：

- `code = 0` 表示成功
- `code = 401` 表示未登录或登录态失效
- `code = 403` 表示无权限
- 其他值按业务失败处理

如果你的后端不是这个结构，建议优先在 `miniprogram/utils/request.js` 里统一适配，而不是在页面里散落判断。

## 登录态续期策略

模板当前内置的是轻量策略：

- 会话对象带 `fetchedAt`
- `dashboard` 页显示时会检查是否超过 30 分钟
- 超时后自动尝试刷新会话

如果后续改成真实 token 体系，建议把这里替换成：

- access token 过期判断
- refresh token 换新
- 刷新失败后强制回登录页

## 页面/模块生成约定

新增页面时，推荐保持下面的结构：

```text
pages/foo/
├── index.js
├── index.json
├── index.wxml
└── index.wxss
```

页面代码建议默认判断：

- 是否需要 `page-status` behavior
- 是否需要 `auth-guard` behavior
- 是否属于 tab 页
- 是否需要订阅 store

新增服务模块时，推荐放到：

```text
services/modules/foo.js
```

并遵守这些约定：

- 一个业务域一个模块
- 所有请求都通过 `utils/request.js`
- 需要登录的请求显式传 `withAuth: true`
- 页面层不直接处理底层 `wx.request`

## 本地脚手架

模板已经内置两个本地脚手架脚本：

```bash
npm run new:page -- order-list list
npm run new:page -- order-form form
npm run new:page -- help-center basic
npm run new:module -- order
```

说明：

- `new-page.js` 支持 `basic`、`list`、`form` 三种模板
- `new-module.js` 会在 `miniprogram/services/modules/` 下生成模块文件
- 生成后需要你自行把页面注册到 `app.json`

## 通用反馈与日志

模板还内置了这些基础工具：

- `miniprogram/utils/feedback.js`
  用于统一 `toast`、`loading`、`confirm`
- `miniprogram/utils/logger.js`
  用于统一日志输出入口
- `miniprogram/utils/track.js`
  用于统一埋点入口，当前默认走本地日志

推荐做法：

- 页面内不要直接散落 `wx.showToast`
- 页面内不要直接散落 `console.log`
- 先统一走 `feedback`、`logger`、`track`

## docs 目录

模板现在还提供：

- [docs/template-guide.md](/Users/pengaro/CodeBuddy/miniprogram-cloudbase-miniprogram-template/docs/template-guide.md:1)
- [docs/migration-checklist.md](/Users/pengaro/CodeBuddy/miniprogram-cloudbase-miniprogram-template/docs/migration-checklist.md:1)

这两份文档适合团队内部做模板交接、项目初始化和上线前自检。

## 云开发调用示例

```javascript
const { ensureUserSession } = require('../../services/user')

const session = await ensureUserSession({ forceRefresh: true })
console.log(session.openid)
```

## 作为标准模板时的建议

- 把首页替换成你的业务工作台或登录页
- 在 `services/` 下按业务域拆分接口模块
- 根据团队规范补充 `store`、`behaviors`、`custom-tab-bar` 等目录
- 新项目初始化时优先改 `miniprogram/config/env.js`
- 如果某个项目不需要云开发，可以移除 `utils/cloud.js` 和 `cloudfunctions/`
