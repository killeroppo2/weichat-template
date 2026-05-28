# wx-pay Plugin

Payment flow skeleton for WeChat Mini-Programs.
Hooks into onRequest to tag payment-related API calls and provides order management stubs.

## Usage

Register the plugin with your plugin system:

```javascript
var { createPluginSystem } = require('./core/plugin')
var { wxPayPlugin } = require('../plugins/wx-pay')

var system = createPluginSystem()
system.register(wxPayPlugin, { apiPrefix: '/api/pay' })
```

## API

- `wxPayPlugin.createOrder(orderData)` - Create a new order. Returns order stub with status and orderId.
- `wxPayPlugin.queryOrder(orderId)` - Query order status by ID.
- `wxPayPlugin.closeOrder(orderId)` - Close an order by ID.
