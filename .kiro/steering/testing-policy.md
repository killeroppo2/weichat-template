# 自动测试要求

- 修改 `cloudfunctions/flowerShopApi/services/` 下任何文件后，必须跑 `npm test` 验证回归
- 新增业务逻辑必须补对应的 `__tests__/*.test.js` 回归用例
- 测试用 `__tests__/helpers/mock-db.js` 的 in-memory mock，不依赖真实云环境
- 不要跳过测试直接提交
- 前端 mock 层 `miniprogram/services/modules/shop.js` 的行为必须与后端 service 保持一致
