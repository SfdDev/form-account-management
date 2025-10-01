<template>
  <v-app>
    <v-main>
      <AccountForm />
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import AccountForm from '@/components/AccountForm.vue';
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.v-application {
  font-family: 'Roboto', sans-serif;
  background-color: #f5f5f5;
  min-width: 320px;
}
</style>