import { computed } from 'vue';
import { ACCOUNT_TYPE } from '@/types/account';

export const useUiConfig = () => {
  const accountTypes = computed(() => [
    { title: 'LDAP', value: ACCOUNT_TYPE.LDAP },
    { title: 'Локальная', value: ACCOUNT_TYPE.LOCAL }
  ]);

  const fieldConfig = computed(() => ({
    labels: {
      maxLength: 50,
      placeholder: 'Введите метки через ;',
      hint: 'Необязательное поле, максимум 50 символов, разделитель ;',
      label: 'Метка'
    },
    login: {
      maxLength: 100,
      placeholder: 'Введите логин',
      label: 'Логин *'
    },
    password: {
      maxLength: 100,
      placeholder: 'Введите пароль',
      label: 'Пароль *'
    },
    accountType: {
      label: 'Тип записи *'
    }
  }));

  return {
    accountTypes,
    fieldConfig
  };
};