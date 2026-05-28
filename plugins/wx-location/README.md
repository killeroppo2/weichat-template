# wx-location Plugin

Location services plugin for WeChat Mini-Programs.
Hooks into onError to handle location permission failures gracefully.

## Usage

Register the plugin with your plugin system:

```javascript
var { createPluginSystem } = require('./core/plugin')
var { wxLocationPlugin } = require('../plugins/wx-location')

var system = createPluginSystem()
system.register(wxLocationPlugin, { fallback: { lat: 39.9, lng: 116.4 } })
```

## API

- `wxLocationPlugin.getLocation(options)` - Get current location. Returns location stub.
- `wxLocationPlugin.watchLocation(callback)` - Start watching location changes. Returns a watch ID.
- `wxLocationPlugin.stopWatch(watchId)` - Stop watching by ID. Returns true if watcher was active.
