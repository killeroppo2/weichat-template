# Changelog

All notable changes to this project are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/).

## [2.0.0] - Phase 4: Excellence Polish

### Added
- Security utilities: HTML escaping, data masking (phone/email/ID), input sanitization, URL validation, rate limiter
- Security constants module with configurable thresholds
- Enhanced analytics: funnel tracking, batch event queue, user properties
- Enhanced tracking: page views with duration, structured events, timing, error tracking
- Track-page behavior for automatic page lifecycle analytics
- WebSocket utility with auto-reconnect, exponential backoff, heartbeat, and message queue
- WebSocket constants for connection states and event types
- Integration tests: login flow, order CRUD, offline retry, plugin lifecycle
- CONTRIBUTING.md with development guidelines
- Complete README rewrite with architecture diagram and philosophy

## [1.3.0] - Phase 3: Production Readiness

### Added
- Schema-based data validation library (validator.js)
- Pre-built validation schemas for orders and login (schemas.js)
- Network monitor utility wrapping wx.onNetworkStatusChange
- Offline request queue with persistence and auto-flush on reconnect
- Circuit breaker pattern for repeated failures (circuit-breaker.js)
- Image utilities: chooseAndCompress, thumbnail paths, batch upload progress
- Lazy-image behavior using intersection observer
- Typed event bus with on/once/off/emit, wildcard listeners, and leak detection
- Event constants module defining all known event names
- Event-cleanup behavior for automatic listener teardown
- Design token system with CSS custom properties (tokens.wxss)
- Dark mode stylesheet (dark.wxss)
- Theme manager with runtime light/dark switching (config/theme.js)

## [1.2.0] - Phase 2: Developer Experience

### Added
- ESLint configuration for consistent code style
- Prettier configuration for automatic formatting
- GitHub Actions CI workflow (lint + test on push/PR)
- Husky pre-commit hook for quality gates
- Scaffolding script: new-page (basic/list/form templates)
- Scaffolding script: new-module (service module generator)
- Scaffolding script: new-component (component generator)
- JSDoc type definitions (types.js)
- Plugin system with hook-based architecture (core/plugin.js)
- Logger plugin example (plugins/logger-plugin.js)
- Feature flag management system (config/feature-flags.js)
- Environment detection utility (config/env.js enhancements)
- App context module (core/app-context.js)

## [1.1.0] - Phase 1: Architecture Foundation

### Added
- Token store for session caching (utils/token-store.js)
- Request interceptor chain (utils/interceptor.js)
- Smart retry with exponential backoff and jitter (utils/retry.js)
- Enhanced store with pub/sub state management (store/index.js)
- Store actions for async business flows (store/actions.js)
- Router guard system with before/after hooks (utils/router-guard.js)
- Error boundary utility for graceful failure handling (utils/error-boundary.js)
- Performance measurement utilities (utils/perf.js)

## [1.0.0] - Initial Template

### Added
- Clean miniprogram template with cloud development support
- Environment configuration with develop/trial/release profiles
- Cloud development initialization and function call wrapper
- Promise-based request utility with auth injection and error handling
- Unified router with query string building
- Auth utilities and login page skeleton
- Storage wrapper for typed local caching
- Lightweight global store
- Page behaviors: page-status, auth-guard, list-page, form-page
- Reusable components: app-card, app-empty, app-filter-bar, app-search, app-status, app-upload
- Order demo module with full CRUD and status transitions
- Mock/API data source switching via feature flags
- Cloud functions: getOpenId, getOrderStats
- Custom tab bar
- Scaffolding scripts for pages and modules
- Error and network error pages
- Feedback, logger, and track utilities
- Upload utility with mock/cloud switching
- Migration checklist and template guide documentation
