# wx-share Plugin

Provides share card configuration and auto-setup for WeChat Mini-Programs.
Hooks into onNavigate to automatically enable sharing on navigated pages.

## Usage

Register the plugin with your plugin system:

```javascript
var { createPluginSystem } = require('./core/plugin')
var { wxSharePlugin } = require('../plugins/wx-share')

var system = createPluginSystem()
system.register(wxSharePlugin)
```

## API

- `wxSharePlugin.setShareInfo(config)` - Set share card configuration (title, path, imageUrl).
- `wxSharePlugin.getShareInfo()` - Get current share configuration.
- `wxSharePlugin.getShareCard(overrides)` - Get a share card object with optional overrides merged in.
