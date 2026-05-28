const { createGuardChain } = require('../../miniprogram/utils/router-guard');

describe('utils/router-guard', () => {
  describe('createGuardChain', () => {
    it('returns object with beforeEach, afterEach, runBeforeGuards, runAfterHooks', () => {
      const chain = createGuardChain();
      expect(typeof chain.beforeEach).toBe('function');
      expect(typeof chain.afterEach).toBe('function');
      expect(typeof chain.runBeforeGuards).toBe('function');
      expect(typeof chain.runAfterHooks).toBe('function');
    });

    describe('beforeEach', () => {
      it('registers a guard and returns a remove function', () => {
        const chain = createGuardChain();
        const remove = chain.beforeEach(function () { return true; });
        expect(typeof remove).toBe('function');
      });

      it('remove function unregisters the guard', () => {
        const chain = createGuardChain();
        const guard = jest.fn().mockReturnValue(false);
        const remove = chain.beforeEach(guard);

        remove();

        const result = chain.runBeforeGuards('/target', '/current');
        expect(result.allowed).toBe(true);
        expect(guard).not.toHaveBeenCalled();
      });
    });

    describe('runBeforeGuards', () => {
      it('returns allowed:true when no guards registered', () => {
        const chain = createGuardChain();
        const result = chain.runBeforeGuards('/page1', '/page2');
        expect(result.allowed).toBe(true);
        expect(result.redirect).toBeNull();
      });

      it('returns allowed:true when all guards return true', () => {
        const chain = createGuardChain();
        chain.beforeEach(function () { return true; });
        chain.beforeEach(function () { return true; });

        const result = chain.runBeforeGuards('/to', '/from');
        expect(result.allowed).toBe(true);
      });

      it('returns allowed:false when a guard returns false', () => {
        const chain = createGuardChain();
        chain.beforeEach(function () { return true; });
        chain.beforeEach(function () { return false; });

        const result = chain.runBeforeGuards('/to', '/from');
        expect(result.allowed).toBe(false);
        expect(result.redirect).toBeNull();
      });

      it('returns redirect path when guard returns a string', () => {
        const chain = createGuardChain();
        chain.beforeEach(function () { return '/pages/login/index'; });

        const result = chain.runBeforeGuards('/to', '/from');
        expect(result.allowed).toBe(false);
        expect(result.redirect).toBe('/pages/login/index');
      });

      it('stops running guards after first rejection', () => {
        const chain = createGuardChain();
        const guard1 = jest.fn().mockReturnValue(false);
        const guard2 = jest.fn().mockReturnValue(true);
        chain.beforeEach(guard1);
        chain.beforeEach(guard2);

        chain.runBeforeGuards('/to', '/from');
        expect(guard1).toHaveBeenCalled();
        expect(guard2).not.toHaveBeenCalled();
      });

      it('passes to and from to each guard', () => {
        const chain = createGuardChain();
        const guard = jest.fn().mockReturnValue(true);
        chain.beforeEach(guard);

        chain.runBeforeGuards('/target', '/current');
        expect(guard).toHaveBeenCalledWith('/target', '/current');
      });
    });

    describe('afterEach', () => {
      it('registers a hook and returns a remove function', () => {
        const chain = createGuardChain();
        const remove = chain.afterEach(function () {});
        expect(typeof remove).toBe('function');
      });

      it('remove function unregisters the hook', () => {
        const chain = createGuardChain();
        const hook = jest.fn();
        const remove = chain.afterEach(hook);

        remove();
        chain.runAfterHooks('/to', '/from');
        expect(hook).not.toHaveBeenCalled();
      });
    });

    describe('runAfterHooks', () => {
      it('calls all registered after hooks', () => {
        const chain = createGuardChain();
        const hook1 = jest.fn();
        const hook2 = jest.fn();
        chain.afterEach(hook1);
        chain.afterEach(hook2);

        chain.runAfterHooks('/to', '/from');
        expect(hook1).toHaveBeenCalledWith('/to', '/from');
        expect(hook2).toHaveBeenCalledWith('/to', '/from');
      });

      it('does nothing when no hooks registered', () => {
        const chain = createGuardChain();
        expect(() => chain.runAfterHooks('/to', '/from')).not.toThrow();
      });
    });
  });
});
