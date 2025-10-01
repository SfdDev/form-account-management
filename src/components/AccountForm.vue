<template>
    <v-container class="account-form">
      <div class="form-header">
        <v-row align="center" justify="space-between">
          <v-col cols="12" sm="6">
            <h2 class="text-h4 font-weight-bold">Управление учетными записями</h2>
          </v-col>
          <v-col cols="12" sm="6" class="text-sm-right">
            <v-btn
              color="primary"
              @click="addNewAccount"
            prepend-icon="mdi-plus"
              size="large"
              class="text-caption text-sm-body-2"
            >
              Добавить учетную запись
            </v-btn>
          </v-col>
        </v-row>
      </div>
  
      <v-divider class="my-6"></v-divider>
  
      <div class="accounts-list">
        <AccountItem
          v-for="(account, index) in accountForms"
          :key="account.id"
          :account="account"
          :index="index"
      :field-errors="fieldErrors"
      :has-errors="hasErrors"
      :get-errors="getErrors"
      :handle-type-change="onAccountTypeChange"
      :update-form="updateForm"
      :validate-and-save-account="validateAndSaveAccount"
          @update:account-type="onAccountTypeChange"
          @update:field="handleFieldUpdate"
          @delete="onDelete"
        />
      </div>
  
      <v-snackbar
        v-model="snackbar.show"
        :color="snackbar.color"
        :timeout="3000"
      >
        {{ snackbar.message }}
      </v-snackbar>
    </v-container>
  </template>
  
  <script setup lang="ts">
  import { ref, onMounted } from 'vue';
  import AccountItem from './AccountItem.vue';
  import { useAccounts } from '../composables/useAccounts';
  
  const {
    accountForms,
    loadAccountsFromStore,
    addNewAccount,
    deleteAccount,
    handleAccountTypeChange,
    validateAndSaveAccount,
    fieldErrors,
    hasErrors,
    getErrors,
    updateForm,
  } = useAccounts();
  
  const snackbar = ref({
    show: false,
    message: '',
    color: 'success'
  });
  
  const handleFieldUpdate = (accountId: string) => {
    const ok = validateAndSaveAccount(accountId);
    if (ok) {
      snackbar.value = { show: true, message: 'Учетная запись сохранена', color: 'success' };
    } else {
      snackbar.value = { show: true, message: 'Заполните обязательные поля', color: 'error' };
    }
  };

  const onAccountTypeChange = (accountId: string) => {
    handleAccountTypeChange(accountId);
    const ok = validateAndSaveAccount(accountId);
    if (ok) {
      snackbar.value = { show: true, message: 'Тип записи обновлен', color: 'info' };
    } else {
      snackbar.value = { show: true, message: 'Заполните обязательные поля', color: 'error' };
    }
  };

  const onDelete = (accountId: string) => {
    deleteAccount(accountId);
    snackbar.value = { show: true, message: 'Учетная запись удалена', color: 'info' };
  };


  
  // Инициализация формы из store
  onMounted(() => {
    loadAccountsFromStore();
  });
  </script>
  
  <style scoped>
  .account-form {
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .form-header {
    margin-bottom: 20px;
  }

  .form-info {
    background: #e6f3ff;
    color: #0b5394;
    border: 1px solid rgba(11, 83, 148, 0.15);
    border-radius: 8px;
    padding: 10px 12px;
    margin: 0 0 16px 0;
    font-size: 0.875rem;
  }
  
  .accounts-list {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  
  @media (max-width: 960px) {
    .form-header {
      text-align: center;
    }
  }
  </style>