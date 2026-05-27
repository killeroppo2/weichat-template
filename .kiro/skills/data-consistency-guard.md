# 数据一致性守卫（Data Consistency Guard）

## 触发时机

当开发者修改或新增以下类型代码时自动检查：
- 包含 `===`、`!==`、`includes`、`indexOf` 等比较操作符的条件判断
- 涉及数据库字段值的 if/switch 分支
- 前端展示层与后端存储层的字段映射

## 核心规则

### 规则 1：业务枚举必须有唯一真值来源（Single Source of Truth）

所有业务状态/类型字段的合法值必须定义在统一常量文件中，禁止在判断处硬编码字符串。

**正确做法：**
```js
// core/constants.js — 唯一真值来源
const DELIVERY_METHOD = Object.freeze({
  DELIVERY: 'delivery',
  PICKUP: 'pickup'
})

// 任何需要判断配送方式的地方
if (order.deliveryMethod === DELIVERY_METHOD.DELIVERY) { ... }
```

**禁止做法：**
```js
// 直接硬编码字符串 — 一旦存储值与硬编码不一致就出 bug
if (order.deliveryMethod === 'delivery') { ... }
// 另一处用了中文
if (order.deliveryMethod === '跑腿配送') { ... }
```

### 规则 2：同一字段的判断逻辑必须收敛到一个函数

当多个页面/模块需要判断同一个字段时，必须抽成一个共享函数，禁止各处自己写判断条件。

**正确做法：**
```js
// utils/order-helpers.js
function isDeliveryOrder(order) {
  return order.deliveryMethod === DELIVERY_METHOD.DELIVERY
}

// 所有页面统一 require 后调用
const { isDeliveryOrder } = require('../../utils/order-helpers')
if (isDeliveryOrder(order)) { ... }
```

**禁止做法：**
```js
// page-A 自己写一套判断（兼容了两种值）
if (order.deliveryMethod === '跑腿配送' || order.deliveryMethod === 'delivery')

// page-B 自己写另一套（只匹配一种值）
if (order.deliveryMethod === 'delivery')
```

### 规则 3：存储层只存机器值，展示层负责转中文

- **数据库/API 返回值**：永远用英文标识符（`delivery`、`pickup`、`pending`）
- **UI 展示**：在渲染层（wxml / template / decorateOrder）做翻译

**正确做法：**
```js
// 存储 → 英文
order.deliveryMethod = 'delivery'

// 展示 → 翻译
const DELIVERY_METHOD_LABELS = {
  delivery: '跑腿配送',
  pickup: '到店自提'
}
const displayText = DELIVERY_METHOD_LABELS[order.deliveryMethod] || '未知'
```

**禁止做法：**
```js
// 数据库里直接存中文
order.deliveryMethod = '跑腿配送'  // ← 日后英文/中文混存，判断永远出 bug
```

### 规则 4：兼容层必须显式标注且有计划移除

如果历史数据已经存了不一致的值（如既有 `'delivery'` 又有 `'跑腿配送'`），兼容逻辑必须：
1. 集中在一个 normalize 函数里
2. 标注 `// COMPAT: 兼容旧数据，待数据迁移后移除`
3. 有对应的数据迁移脚本或 TODO

```js
// COMPAT: 兼容旧数据中的中文 deliveryMethod，待全量迁移后移除
function normalizeDeliveryMethod(value) {
  if (value === '跑腿配送') return 'delivery'
  if (value === '到店自提') return 'pickup'
  return value
}
```

### 规则 5：关键分支必须打印判断依据

在涉及"走 A 路径还是 B 路径"的关键 if 分支前，必须打印决策依据字段的实际值，格式：

```js
console.log(`[模块名] 关键判断: fieldName=${actualValue}, 判断结果=${result}`)
```

这样一旦走错分支，日志里 5 秒钟就能定位是值不对还是条件不对。

## 代码审查检查清单

当 PR 中出现以下 pattern 时，标记为需要修改：

- [ ] `=== '某中文字符串'` 出现在业务判断（非 UI 展示）中 → 应改用常量
- [ ] 同一个字段的判断逻辑在两个以上文件中独立出现 → 应抽共享函数
- [ ] 新增的 if 分支没有对应的日志输出 → 关键路径需加日志
- [ ] 数据库写入时用了中文值作为状态/类型标识 → 应改为英文标识符
- [ ] 兼容多种值的判断没有标注 COMPAT 注释 → 需标注并关联迁移计划

## 本项目已知需要统一的字段

| 字段 | 数据库应存 | 已知历史脏值 | 判断函数 |
|---|---|---|---|
| `deliveryMethod` | `'delivery'` / `'pickup'` | `'跑腿配送'`、`'到店自提'` | `isDeliveryOrder(order)` |
| `order.status` | 中文状态（`'待制作'`等）| 无脏值 | `ORDER_STATUS` 常量 |
| `deliveryStatus` | 中文（`'待配送'`等）| 无脏值 | 直接比较 |

## 示例：本次 bug 如果遵循此规范会如何

1. `order-detail/index.js` 不会自己写 `=== 'delivery'`，而是 `require` 共享的 `isDeliveryOrder`
2. `isDeliveryOrder` 只在一个地方定义，修一处全局生效
3. 即使历史数据有中文值，兼容逻辑也集中在一个 normalize 函数里，不会遗漏
