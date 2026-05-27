# 模板使用指南

## 新项目启动顺序

1. 配置 `miniprogram/config/env.js`
2. 部署 `cloudfunctions/getOpenId`
3. 视情况部署 `cloudfunctions/getOrderStats`
4. 确认首页、工作台、登录流都能正常访问
5. 再开始替换业务模块

## 推荐替换顺序

1. 保留 `config/`、`utils/`、`store/`
2. 替换 `pages/dashboard/`
3. 替换 `services/modules/order.js` 为你的真实业务模块
4. 视项目需要保留或删除 `pages/index/`

## 不建议一开始就删的内容

- `utils/request.js`
- `utils/auth.js`
- `store/actions.js`
- `behaviors/page-status.js`
- `behaviors/auth-guard.js`

这些通常会成为后续项目里最稳定的公共基础层。
