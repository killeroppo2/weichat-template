# WeChat Miniprogram Template

A production-ready WeChat miniprogram template that gives your team a solid foundation: cloud development, authentication, offline resilience, a plugin system, and 900+ tests. Start building features on day one.

> "Less is gain, more is confusion." -- Dao De Jing, Chapter 22

## Architecture

```
+------------------------------------------------------------------+
|                         Pages Layer                               |
|   dashboard / order-list / order-form / order-detail / login      |
+------------------------------------------------------------------+
         |               |               |              |
         v               v               v              v
+------------------------------------------------------------------+
|                       Behaviors Layer                             |
|  auth-guard | list-page | form-page | page-status | track-page   |
|  lazy-image | event-cleanup                                       |
+------------------------------------------------------------------+
         |               |               |              |
         v               v               v              v
+------------------------------------------------------------------+
|                       Services Layer                              |
|    user.js | modules/order.js | mock/ | api/                     |
+------------------------------------------------------------------+
         |               |               |              |
         v               v               v              v
+------------------------------------------------------------------+
|                        Utils Layer                                |
|  request | router | storage | validator | security | websocket   |
|  analytics | track | event-bus | network-monitor | offline-queue  |
|  cloud | logger | feedback | upload | image | retry               |
+------------------------------------------------------------------+
         |               |               |              |
         v               v               v              v
+------------------------------------------------------------------+
|                     wx.* Native APIs                              |
|  wx.request | wx.cloud | wx.navigateTo | wx.connectSocket | ...  |
+------------------------------------------------------------------+
```

Each layer depends only on the layer below. Every module can be removed independently without breaking others.

## Philosophy

This template is guided by three principles:

1. **Composability over completeness.** Every utility is a standalone module. Need WebSocket? Use it. Don't need it? Delete the file. Nothing breaks.

2. **Removability as a design constraint.** If removing a module requires touching more than its direct consumers, the architecture is wrong. This template never has that problem.

3. **Convention over configuration.** Consistent patterns (services follow mock/api duality, constants are centralized, behaviors encapsulate reusable page logic) mean new team members can contribute within hours, not days.

## Quick Start

```bash
# 1. Clone and install
git clone <your-repo-url>
npm install

# 2. Configure your cloud environment
# Edit miniprogram/config/env.js with your cloud env ID

# 3. Open in WeChat DevTools and deploy cloud functions
# Upload cloudfunctions/getOpenId, then run the miniprogram
```

That's it. The template runs with mock data out of the box.

## Feature Catalog

| Module | Location | Purpose |
|--------|----------|---------|
| Request | `utils/request.js` | Promise-based HTTP with interceptors, auth injection, retry |
| Router | `utils/router.js` | Unified navigation with guard chain support |
| Token Store | `utils/token-store.js` | Session caching and token management |
| Interceptors | `utils/interceptor.js` | Request/response interceptor chain |
| Retry | `utils/retry.js` | Exponential backoff with jitter and circuit breaker |
| Validator | `utils/validator.js` | Schema-based form validation |
| Schemas | `utils/schemas.js` | Pre-built validation schemas |
| Security | `utils/security.js` | XSS prevention, data masking, rate limiting |
| Network Monitor | `utils/network-monitor.js` | Online/offline detection and callbacks |
| Offline Queue | `utils/offline-queue.js` | Request queuing with auto-flush on reconnect |
| WebSocket | `utils/websocket.js` | Managed WS with reconnect, heartbeat, message queue |
| Event Bus | `utils/event-bus.js` | Typed pub/sub with wildcard and auto-cleanup |
| Analytics | `utils/analytics.js` | Funnel tracking, batch queue, user properties |
| Track | `utils/track.js` | Page views, events, timing, error tracking |
| Image | `utils/image.js` | Choose, compress, thumbnails, batch upload |
| Storage | `utils/storage.js` | Typed localStorage wrapper |
| Logger | `utils/logger.js` | Unified log output with levels |
| Feedback | `utils/feedback.js` | Toast, loading, confirm dialogs |
| Upload | `utils/upload.js` | File upload with mock/cloud switching |
| Cloud | `utils/cloud.js` | Cloud init, function calls |
| Router Guard | `utils/router-guard.js` | Before/after navigation guards |
| Error Boundary | `utils/error-boundary.js` | Graceful error handling wrapper |
| Performance | `utils/perf.js` | Timing and measurement utilities |
| Plugin System | `core/plugin.js` | Extensible hook-based plugin architecture |
| Feature Flags | `config/feature-flags.js` | Runtime feature toggle management |
| Env Config | `config/env.js` | Multi-environment configuration |
| Theme | `config/theme.js` | Light/dark theme switching |
| Design Tokens | `styles/tokens.wxss` | CSS custom properties for consistent design |
| Store | `store/index.js` | Lightweight state management with pub/sub |
| Auth Guard | `behaviors/auth-guard.js` | Page-level authentication check |
| List Page | `behaviors/list-page.js` | Pagination, refresh, search behavior |
| Form Page | `behaviors/form-page.js` | Form state, validation, submission |
| Track Page | `behaviors/track-page.js` | Auto page view/leave tracking |
| Lazy Image | `behaviors/lazy-image.js` | Intersection observer image loading |
| Event Cleanup | `behaviors/event-cleanup.js` | Auto event listener cleanup on detach |

## For Developers

### Adding a New Page

```bash
npm run new:page -- my-page basic    # basic page
npm run new:page -- my-page list     # list page with pagination
npm run new:page -- my-page form     # form page with validation
```

Then register the page in `app.json`.

### Adding a New Service Module

```bash
npm run new:module -- product
```

This creates `miniprogram/services/modules/product.js` following the mock/api switching pattern.

### Adding a New Component

```bash
npm run new:component -- my-widget
```

This creates a component directory under `miniprogram/components/`.

### Using Plugins

```javascript
const { createPluginSystem } = require('./core/plugin')
const system = createPluginSystem()

system.register({
  name: 'my-plugin',
  install(ctx, options) {
    ctx.hook('onRequest', (config) => { /* ... */ })
    ctx.hook('onError', (error) => { /* ... */ })
  }
})
```

Available hooks: `onRequest`, `onResponse`, `onStateChange`, `onNavigate`, `onError`.

### Mock / API Switching

```javascript
// miniprogram/config/index.js
features: {
  orderDataSource: 'mock',  // Switch to 'api' for real backend
  uploadProvider: 'mock'    // Switch to 'cloud' for wx.cloud.uploadFile
}
```

Pages never know which data source they're using.

## Testing

```bash
# Run all tests
npx jest

# Run with coverage report
npx jest --coverage

# Run specific test file
npx jest __tests__/utils/security.test.js

# Run integration tests only
npx jest __tests__/integration/
```

Test patterns used in this project:

- **Unit tests** for every utility, constant, and behavior module
- **Integration tests** for multi-module flows (login, CRUD, offline retry, plugins)
- **Mock-mode services** for testing business logic without network
- **wx API mocks** in `__tests__/helpers/setup.js` provide a complete test environment

Coverage target: 90%+ across statements, branches, functions, and lines.

## Design Principles

1. **No circular dependencies.** The dependency graph is a DAG. Layer N only imports from layer N+1.

2. **Every module is independently removable.** Delete `utils/websocket.js` and only code that explicitly imported it needs attention. Nothing else breaks.

3. **Errors are boundaries, not crashes.** The error-boundary utility, circuit breaker, and offline queue ensure graceful degradation.

4. **Convention reduces decisions.** Constants live in `constants/`. Services follow mock/api duality. Behaviors encapsulate reusable page patterns. New developers follow existing patterns.

5. **Tests prove correctness.** 900+ tests maintain confidence during refactoring. Every new module includes comprehensive tests.

## Project Structure

```
.
├── miniprogram/           # App source code
│   ├── behaviors/         # Reusable page behaviors
│   ├── components/        # Shared UI components
│   ├── config/            # Environment and feature configuration
│   ├── constants/         # Centralized constants and enums
│   ├── core/              # Plugin system and app context
│   ├── pages/             # App pages
│   ├── services/          # Business logic (mock + api)
│   ├── store/             # Global state management
│   ├── styles/            # Design tokens and themes
│   └── utils/             # Core utilities
├── cloudfunctions/        # Cloud functions (getOpenId, getOrderStats)
├── __tests__/             # Test suite mirroring source structure
├── scripts/               # Scaffolding CLI tools
├── templates/             # Page and module templates
└── docs/                  # Migration and guide documentation
```

## Credits

Built with care for teams who value simplicity, testability, and developer experience. Every line exists because it earns its place.
