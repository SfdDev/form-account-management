import { ref, computed } from 'vue';
import type { AccountForm, FieldErrors } from '@/types/account';
import { ACCOUNT_TYPE } from '@/types/account';

export const useValidation = () => {
  const fieldErrors = ref<FieldErrors>({});

  const validateAccount = (accountId: string, account: AccountForm) => {
    const errors: FieldErrors[string] = {};

    // Валидация метки
    if (account.labels.length > 50) {
      errors.labels = 'Метка не должна превышать 50 символов';
    }

    // Валидация типа записи
    if (!account.accountType) {
      errors.accountType = 'Тип записи обязателен для заполнения';
    }

    // Валидация логина
    if (!account.login.trim()) {
      errors.login = 'Логин обязателен для заполнения';
    } else if (account.login.length > 100) {
      errors.login = 'Логин не должен превышать 100 символов';
    }

    // Валидация пароля для локальных учетных записей
    if (account.accountType === ACCOUNT_TYPE.LOCAL) {
      if (!account.password.trim()) {
        errors.password = 'Пароль обязателен для локальных учетных записей';
      } else if (account.password.length > 100) {
        errors.password = 'Пароль не должен превышать 100 символов';
      }
    }

    if (Object.keys(errors).length === 0) {
      delete fieldErrors.value[accountId];
      return true;
    } else {
      fieldErrors.value[accountId] = errors;
      return false;
    }
  };

  const hasErrors = (accountId: string): boolean => {
    const errors = fieldErrors.value[accountId];
    return !!errors && Object.keys(errors).length > 0;
  };

  const getErrors = (accountId: string) => {
    if (!fieldErrors.value[accountId]) return [];
    return Object.values(fieldErrors.value[accountId]).filter(error => error) as string[];
  };

  const clearErrors = (accountId: string) => {
    delete fieldErrors.value[accountId];
  };

  return {
    fieldErrors: computed(() => fieldErrors.value),
    validateAccount,
    hasErrors,
    getErrors,
    clearErrors
  };
};