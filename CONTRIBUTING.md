# Contributing

Thank you for contributing to this template. This document covers the conventions and requirements for all changes.

## Code Style

- **Module system:** CommonJS (`require` / `module.exports`) throughout
- **Variables:** Use `var` in utility modules for maximum compatibility; `const`/`let` in config and service files is acceptable
- **Functions:** Prefer named function declarations over arrow functions in utility modules
- **Naming:** camelCase for variables and functions, PascalCase for constructors, UPPER_SNAKE for constants
- **Files:** kebab-case for filenames (e.g., `offline-queue.js`, `network-monitor.js`)
- **Exports:** Always export at the bottom of the file with explicit property names

## Adding New Modules

### Utilities (`miniprogram/utils/`)

1. Create the utility file with JSDoc documentation
2. Export a clear public API (prefer factory functions like `createXxx()`)
3. Create corresponding test file at `__tests__/utils/<name>.test.js`
4. Add constants to `miniprogram/constants/` if the module introduces named values

### Services (`miniprogram/services/modules/`)

1. Use the scaffolding: `npm run new:module -- <name>`
2. Follow the mock/api switching pattern (see `modules/order.js`)
3. All requests must go through `utils/request.js`
4. Authenticated requests use `withAuth: true`

### Behaviors (`miniprogram/behaviors/`)

1. Return a Behavior config object
2. Use `pageLifetimes` for page show/hide hooks
3. Use `lifetimes` for component attached/detached hooks
4. Document expected data properties in JSDoc

### Constants (`miniprogram/constants/`)

1. Use UPPER_SNAKE_CASE for all constant values
2. Group related constants in a single object export
3. Add tests verifying the constant values exist

## Test Requirements

- **Coverage:** Maintain 90%+ across statements, branches, functions, and lines
- **All tests must pass:** Run `npx jest --passWithNoTests` before committing
- **Test location:** Mirror source structure in `__tests__/`
- **Mocking:** Only mock wx APIs (defined in `__tests__/helpers/setup.js`). Integration tests should exercise real module interactions.
- **New features:** Every new module must include comprehensive tests

### Running Tests

```bash
npx jest                           # Run all tests
npx jest --coverage                # With coverage report
npx jest __tests__/utils/foo.test.js  # Single file
npx jest --watch                   # Watch mode during development
```

## PR Checklist

Before submitting a pull request, verify:

- [ ] All existing tests pass (`npx jest --passWithNoTests`)
- [ ] New code has corresponding tests
- [ ] Coverage remains at 90%+
- [ ] No circular dependencies introduced
- [ ] New modules can be removed without breaking unrelated code
- [ ] Constants are centralized (not hardcoded strings in logic)
- [ ] JSDoc comments on public functions
- [ ] File follows existing naming conventions

## Architecture Rules

1. **No circular dependencies.** The dependency graph must remain a DAG. Use `constants/` or restructure if you find yourself needing a circular import.

2. **Modules must be independently removable.** If deleting your module requires changes beyond its direct consumers, refactor the coupling.

3. **Layers only depend downward.** Pages use behaviors and services. Services use utils. Utils use wx APIs. Never the reverse.

4. **Mock/API duality for services.** Every service module should support both mock and real implementations, switchable via feature flags.

5. **Centralize constants.** Named values belong in `constants/`. Magic strings in logic are not acceptable.

6. **Behaviors encapsulate patterns.** If you find yourself copying logic between pages, extract a behavior.

## Commit Messages

Use conventional commit prefixes:

- `feat:` - New feature or module
- `fix:` - Bug fix
- `chore:` - Tooling, config, or maintenance
- `docs:` - Documentation only
- `refactor:` - Code change with no feature/fix
- `test:` - Test additions or fixes

Example: `feat: add rate limiter to security utilities`

## Questions?

Open an issue for architectural discussions or convention proposals.
