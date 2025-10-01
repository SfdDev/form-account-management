import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Account, AccountForm, AccountLabel } from '@/types/account';
import { ACCOUNT_TYPE } from '@/types/account';

export const useAccountStore = defineStore('accounts', () => {
  const accounts = ref<Account[]>([]);

  // Загрузка из localStorage при инициализации
  const loadFromStorage = () => {
    try {
      if (typeof window === 'undefined') return;
      const stored = localStorage.getItem('accounts');
      if (stored) {
        accounts.value = JSON.parse(stored);
      }
    } catch {
      // ignore storage errors (private mode / quota / SSR)
    }
  };

  // Сохранение в localStorage
  const saveToStorage = () => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem('accounts', JSON.stringify(accounts.value));
    } catch {
      // ignore storage errors
    }
  };

  // Загружаем данные при создании store
  loadFromStorage();

  const addAccount = (accountData: AccountForm) => {
    const labels: AccountLabel[] = accountData.labels
      .split(';')
      .map((label: string) => label.trim())
      .filter((label: string) => label.length > 0)
      .map((label: string) => ({ text: label }));

    const newAccount: Account = {
      id: Date.now().toString(),
      labels,
      accountType: accountData.accountType,
      login: accountData.login,
      password: accountData.accountType === ACCOUNT_TYPE.LOCAL ? accountData.password : null
    };

    accounts.value.push(newAccount);
    saveToStorage();
    return newAccount;
  };

  const updateAccount = (id: string, accountData: AccountForm) => {
    const index = accounts.value.findIndex((acc: Account) => acc.id === id);
    if (index !== -1) {
      const existingAccount: Account = accounts.value[index] as Account;
      const labels: AccountLabel[] = accountData.labels
        .split(';')
        .map((label: string) => label.trim())
        .filter((label: string) => label.length > 0)
        .map((label: string) => ({ text: label }));

      accounts.value[index] = {
        id: existingAccount.id,
        labels,
        accountType: accountData.accountType,
        login: accountData.login,
        password: accountData.accountType === ACCOUNT_TYPE.LOCAL ? accountData.password : null
      };
      saveToStorage();
    }
  };

  const deleteAccount = (id: string) => {
    accounts.value = accounts.value.filter((acc: Account) => acc.id !== id);
    saveToStorage();
  };

  const getAccountById = (id: string) => {
    return computed<Account | undefined>(() => accounts.value.find((acc: Account) => acc.id === id));
  };

  return {
    accounts: computed(() => accounts.value),
    addAccount,
    updateAccount,
    deleteAccount,
    getAccountById
  };
});