const { pickFields, trimFormValues } = require('../../miniprogram/utils/form');

describe('utils/form', () => {
  describe('pickFields', () => {
    it('extracts specified fields from form object', () => {
      const form = { name: 'Alice', age: 30, email: 'alice@test.com' };
      const result = pickFields(form, ['name', 'email']);
      expect(result).toEqual({ name: 'Alice', email: 'alice@test.com' });
    });

    it('returns undefined for fields not in form', () => {
      const form = { name: 'Alice' };
      const result = pickFields(form, ['name', 'missing']);
      expect(result).toEqual({ name: 'Alice', missing: undefined });
    });

    it('returns empty object when fields array is empty', () => {
      const form = { name: 'Alice' };
      const result = pickFields(form, []);
      expect(result).toEqual({});
    });

    it('returns empty object when form is empty', () => {
      const result = pickFields({}, ['name']);
      expect(result).toEqual({ name: undefined });
    });

    it('uses default empty object when form is undefined', () => {
      const result = pickFields(undefined, ['name']);
      expect(result).toEqual({ name: undefined });
    });

    it('uses default empty array when fields is undefined', () => {
      const result = pickFields({ name: 'Alice' });
      expect(result).toEqual({});
    });
  });

  describe('trimFormValues', () => {
    it('trims string values', () => {
      const form = { name: '  Alice  ', city: ' Beijing ' };
      const result = trimFormValues(form);
      expect(result).toEqual({ name: 'Alice', city: 'Beijing' });
    });

    it('leaves non-string values unchanged', () => {
      const form = { age: 30, active: true, items: [1, 2] };
      const result = trimFormValues(form);
      expect(result).toEqual({ age: 30, active: true, items: [1, 2] });
    });

    it('handles mixed string and non-string values', () => {
      const form = { name: ' Alice ', age: 30 };
      const result = trimFormValues(form);
      expect(result).toEqual({ name: 'Alice', age: 30 });
    });

    it('returns empty object for empty form', () => {
      const result = trimFormValues({});
      expect(result).toEqual({});
    });

    it('uses default empty object when form is undefined', () => {
      const result = trimFormValues();
      expect(result).toEqual({});
    });
  });
});
