export interface AccountLabel {
    text: string;
  }
  
  export const ACCOUNT_TYPE = {
    LDAP: 'LDAP',
    LOCAL: 'LOCAL'
  } as const;

  export type AccountType = typeof ACCOUNT_TYPE[keyof typeof ACCOUNT_TYPE];
  
  export interface Account {
    id: string;
    labels: AccountLabel[];
    accountType: AccountType;
    login: string;
    password: string | null;
  }
  
  export interface AccountForm {
    labels: string;
    accountType: AccountType;
    login: string;
    password: string;
  }
  
  export interface AccountFormWithId extends AccountForm {
    id: string;
  }
  
  export interface FieldErrors {
    [accountId: string]: {
      labels?: string;
      accountType?: string;
      login?: string;
      password?: string;
    };
  }