<template>
    <v-card
      class="account-item"
      :class="{ 'error-border': hasErrors(account.id) }"
      variant="outlined"
    >
      <v-card-title class="account-header">
        <div class="d-flex justify-space-between align-center w-100 flex-wrap">
          <h3 class="text-h6">Учетная запись {{ index + 1 }}</h3>
          <v-btn
            color="error"
            prepend-icon="mdi-delete"
            variant="tonal"
            size="small"
            @click="$emit('delete', account.id)"
          >
            Удалить
          </v-btn>
        </div>
      </v-card-title>
      <!-- Информационный блок о метках -->
      <div class="info-block">
        для указания меток для одной пары логин/пароль используйте разделитель ;
      </div>

      <v-card-text>
        <v-row>
          <!-- Поле метки -->
          <v-col cols="12" md="6">
            <v-text-field
              v-model="localAccount.labels"
              :label="fieldConfig.labels.label"
              :placeholder="fieldConfig.labels.placeholder"
              :maxlength="fieldConfig.labels.maxLength"
              :hint="fieldConfig.labels.hint"
              :error="!!fieldErrors[account.id]?.labels"
              :error-messages="fieldErrors[account.id]?.labels"
              variant="outlined"
              counter
              persistent-hint
              @blur="syncAndSave"
            />
          </v-col>
  
          <!-- Тип записи -->
          <v-col cols="12" md="6">
            <v-select
              v-model="localAccount.accountType"
              :items="accountTypes"
              :label="fieldConfig.accountType.label"
              :error="!!fieldErrors[account.id]?.accountType"
              :error-messages="fieldErrors[account.id]?.accountType"
              variant="outlined"
              @update:model-value="updateAccountType"
            />
          </v-col>
  
          <!-- Логин -->
          <v-col cols="12" md="6">
            <v-text-field
              v-model="localAccount.login"
              :label="fieldConfig.login.label"
              :placeholder="fieldConfig.login.placeholder"
              :maxlength="fieldConfig.login.maxLength"
              :error="!!fieldErrors[account.id]?.login"
              :error-messages="fieldErrors[account.id]?.login"
              variant="outlined"
              counter
              @blur="syncAndSave"
            />
          </v-col>
  
          <!-- Пароль (только для локальных учетных записей) -->
          <v-col cols="12" md="6" v-if="localAccount.accountType === ACCOUNT_TYPE.LOCAL">
            <v-text-field
              v-model="localAccount.password"
              :label="fieldConfig.password.label"
              :placeholder="fieldConfig.password.placeholder"
              :maxlength="fieldConfig.password.maxLength"
              :error="!!fieldErrors[account.id]?.password"
              :error-messages="fieldErrors[account.id]?.password"
              variant="outlined"
              type="password"
              counter
              @blur="syncAndSave"
            />
          </v-col>
        </v-row>
  
        <!-- Отображение общих ошибок -->
        <v-alert
          v-if="hasErrors(account.id) && getErrors(account.id).length > 0"
          type="error"
          variant="tonal"
          class="mt-4"
        >
          <div v-for="error in getErrors(account.id)" :key="error">
            {{ error }}
          </div>
        </v-alert>
      </v-card-text>
    </v-card>
  </template>
  
  <script setup lang="ts">
  import { ref, watch } from 'vue';
  import type { AccountFormWithId, AccountType } from '@/types/account';
  import { ACCOUNT_TYPE } from '@/types/account';
  import { useUiConfig } from '@/composables/useUiConfig';
  
  interface Props {
    account: AccountFormWithId;
    index: number;
    fieldErrors: Record<string, Partial<Record<'labels' | 'accountType' | 'login' | 'password', string>>>;
    hasErrors: (accountId: string) => boolean;
    getErrors: (accountId: string) => string[];
    handleTypeChange: (accountId: string) => void;
    updateForm: (accountId: string, payload: Partial<Omit<AccountFormWithId, 'id'>>) => void;
    validateAndSaveAccount: (accountId: string) => boolean;
  }
  
  interface Emits {
    (e: 'update:account-type', accountId: string): void;
    (e: 'update:field', accountId: string): void;
    (e: 'delete', accountId: string): void;
  }
  
  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();
  const fieldErrors = props.fieldErrors;
  const validateAndSaveAccount = props.validateAndSaveAccount;
  const hasErrors = props.hasErrors;
  const getErrors = props.getErrors;
  const handleTypeChange = props.handleTypeChange;
  const updateForm = props.updateForm;
  
  const { accountTypes, fieldConfig } = useUiConfig();
  
  // Локальная копия для реактивности
  const localAccount = ref({ ...props.account });
  
  // Следим за изменениями в родительском компоненте
  watch(() => props.account, (newAccount) => {
    localAccount.value = { ...newAccount };
  }, { deep: true });
  
  // Явное сохранение по событию (blur)
  const syncAndSave = () => {
    const val = localAccount.value;
    updateForm(props.account.id, {
      labels: val.labels,
      accountType: val.accountType,
      login: val.login,
      password: val.password,
    });
    validateAndSaveAccount(props.account.id);
    emit('update:field', props.account.id);
  };
  
  const updateAccountType = (value: AccountType) => {
    localAccount.value.accountType = value;
    emit('update:account-type', props.account.id);
    // Синхронизируем и валидируем после смены типа
    updateForm(props.account.id, {
      accountType: value,
      password: value === ACCOUNT_TYPE.LDAP ? '' : localAccount.value.password,
    });
    handleTypeChange(props.account.id);
  };
 
  </script>
  
  <style scoped>
  .account-item {
    border-radius: 12px;
    transition: all 0.3s ease;
  }
  
  .account-item.error-border {
    border-color: rgb(179, 38, 30);
    box-shadow: 0 0 0 1px rgb(179, 38, 30);
  }
  
  .account-header {
    background: rgba(0, 0, 0, 0.02);
    border-bottom: 1px solid rgba(0, 0, 0, 0.12);
    margin-bottom: 15px;
  }

  .info-block {
    background: #e6f3ff;
    color: #0b5394;
    border: 1px solid rgba(11, 83, 148, 0.15);
    border-radius: 8px;
    padding: 10px 12px;
    margin: 0 16px 12px 16px;
    font-size: 0.875rem;
  }
  
  .w-100 {
    width: 100%;
  }
  
  :deep(.v-text-field .v-counter) {
    font-size: 0.75rem;
    color: rgba(0, 0, 0, 0.6);
  }
  </style>