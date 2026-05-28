jest.mock('../../miniprogram/utils/feedback', () => ({
  showError: jest.fn()
}));

const feedback = require('../../miniprogram/utils/feedback');
const formPage = require('../../miniprogram/behaviors/form-page');

describe('behaviors/form-page', () => {
  let context;

  beforeEach(() => {
    jest.clearAllMocks();
    context = {
      data: {
        form: {},
        formRules: {}
      },
      setData: jest.fn()
    };
  });

  describe('data defaults', () => {
    it('should have form default to empty object', () => {
      expect(formPage.data.form).toEqual({});
    });

    it('should have formRules default to empty object', () => {
      expect(formPage.data.formRules).toEqual({});
    });
  });

  describe('setFormValue', () => {
    it('should call setData with path notation for field', () => {
      formPage.methods.setFormValue.call(context, 'name', 'John');

      expect(context.setData).toHaveBeenCalledWith({
        'form.name': 'John'
      });
    });

    it('should handle nested field names', () => {
      formPage.methods.setFormValue.call(context, 'address', '123 Main St');

      expect(context.setData).toHaveBeenCalledWith({
        'form.address': '123 Main St'
      });
    });
  });

  describe('validateForm', () => {
    it('should return true when no rules are defined', () => {
      context.data.formRules = {};
      context.data.form = {};

      const result = formPage.methods.validateForm.call(context);

      expect(result).toBe(true);
    });

    it('should return true when all required fields have values', () => {
      context.data.formRules = {
        name: [{ required: true, message: '请输入名称' }],
        phone: [{ required: true, message: '请输入电话' }]
      };
      context.data.form = {
        name: 'John',
        phone: '12345678'
      };

      const result = formPage.methods.validateForm.call(context);

      expect(result).toBe(true);
    });

    it('should return false when a required field is empty string', () => {
      context.data.formRules = {
        name: [{ required: true, message: '请输入名称' }]
      };
      context.data.form = {
        name: ''
      };

      const result = formPage.methods.validateForm.call(context);

      expect(result).toBe(false);
    });

    it('should return false when a required field is undefined', () => {
      context.data.formRules = {
        name: [{ required: true, message: '请输入名称' }]
      };
      context.data.form = {};

      const result = formPage.methods.validateForm.call(context);

      expect(result).toBe(false);
    });

    it('should return false when a required field is null', () => {
      context.data.formRules = {
        name: [{ required: true, message: '请输入名称' }]
      };
      context.data.form = { name: null };

      const result = formPage.methods.validateForm.call(context);

      expect(result).toBe(false);
    });

    it('should call showError with the rule message on first failing field', () => {
      context.data.formRules = {
        name: [{ required: true, message: '请输入名称' }],
        phone: [{ required: true, message: '请输入电话' }]
      };
      context.data.form = { name: '', phone: '' };

      formPage.methods.validateForm.call(context);

      expect(feedback.showError).toHaveBeenCalledWith('请输入名称');
    });

    it('should use default message when rule message is not specified', () => {
      context.data.formRules = {
        name: [{ required: true }]
      };
      context.data.form = { name: '' };

      formPage.methods.validateForm.call(context);

      expect(feedback.showError).toHaveBeenCalledWith('name不能为空');
    });

    it('should not call showError when validation passes', () => {
      context.data.formRules = {
        name: [{ required: true, message: '请输入名称' }]
      };
      context.data.form = { name: 'John' };

      formPage.methods.validateForm.call(context);

      expect(feedback.showError).not.toHaveBeenCalled();
    });
  });
});
