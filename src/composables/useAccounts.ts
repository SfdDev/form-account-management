import { ref, computed } from 'vue';
import { useAccountStore } from '@/stores/accountStore';
import type { AccountForm, AccountFormWithId, AccountType } from '@/types/account';
import { ACCOUNT_TYPE } from '@/types/account';
import { useValidation } from './useValidation';

export const useAccounts = () => {
  const accountStore = useAccountStore();
  const { validateAccount, hasErrors, getErrors, clearErrors, fieldErrors } = useValidation();

  const accountForms = ref<AccountFormWithId[]>([]);

  // Загрузка учетных записей из store
  const loadAccountsFromStore = () => {
    accountForms.value = accountStore.accounts.map((account: {
      id: string;
      labels: { text: string }[];
      accountType: AccountType;
      login: string;
      password: string | null;
    }): AccountFormWithId => ({
      id: account.id,
      labels: account.labels.map((label: { text: string }) => label.text).join('; '),
      accountType: account.accountType,
      login: account.login,
      password: account.password || ''
    }));
  };

  // Добавление новой учетной записи
  const addNewAccount = () => {
    const newAccount: AccountFormWithId = {
      id: `new-${Date.now()}`,
      labels: '',
      accountType: ACCOUNT_TYPE.LDAP,
      login: '',
      password: ''
    };
    accountForms.value.push(newAccount);
  };

  // Удаление учетной записи
  const deleteAccount = (accountId: string) => {
    const index = accountForms.value.findIndex((acc: AccountFormWithId) => acc.id === accountId);
    if (index !== -1) {
      accountForms.value.splice(index, 1);
      clearErrors(accountId);
      
      // Если это существующая учетная запись, удаляем из store
      if (!accountId.startsWith('new-')) {
        accountStore.deleteAccount(accountId);
      }
    }
  };

  // Обновление локальной формы (синхронизация из компонентов)
  const updateForm = (accountId: string, payload: Partial<Omit<AccountFormWithId, 'id'>>) => {
    const index = accountForms.value.findIndex((acc: AccountFormWithId) => acc.id === accountId);
    if (index === -1) return;
    accountForms.value[index] = Object.assign({}, accountForms.value[index], payload);
  };

  // Обработка изменения типа учетной записи
  const handleAccountTypeChange = (accountId: string) => {
    const account = accountForms.value.find((acc: AccountFormWithId) => acc.id === accountId);
    if (account && account.accountType === ACCOUNT_TYPE.LDAP) {
      account.password = '';
    }
    validateAndSaveAccount(accountId);
  };

  // Валидация и сохранение учетной записи
  const validateAndSaveAccount = (accountId: string): boolean => {
    const account = accountForms.value.find((acc: AccountFormWithId) => acc.id === accountId);
    if (!account) return false;

    const isValid = validateAccount(accountId, account);
    
    if (isValid) {
      saveAccount(accountId);
      return true;
    }
    return false;
  };

  // Сохранение учетной записи в store
  const saveAccount = (accountId: string) => {
    const account = accountForms.value.find((acc: AccountFormWithId) => acc.id === accountId);
    if (!account) return;

    const accountData: AccountForm = {
      labels: account.labels,
      accountType: account.accountType,
      login: account.login,
      password: account.password
    };

    if (accountId.startsWith('new-')) {
      // Новая учетная запись
      const savedAccount = accountStore.addAccount(accountData);
      account.id = savedAccount.id;
    } else {
      // Существующая учетная запись
      accountStore.updateAccount(accountId, accountData);
    }
  };

  // Получение учетной записи по ID
  const getAccountById = (accountId: string) => {
    return computed<AccountFormWithId | undefined>(() => 
      accountForms.value.find((acc: AccountFormWithId) => acc.id === accountId)
    );
  };

  return {
    accountForms: computed(() => accountForms.value),
    fieldErrors,
    loadAccountsFromStore,
    addNewAccount,
    deleteAccount,
    updateForm,
    handleAccountTypeChange,
    validateAndSaveAccount,
    hasErrors,
    getErrors,
    getAccountById
  };
};