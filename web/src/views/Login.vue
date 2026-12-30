<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api, auth } from '../store.js';

const route = useRoute();
const router = useRouter();

const username = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: username.value.trim(), password: password.value })
    });
    auth.setSession(data.token, data.user);
    router.push(typeof route.query.redirect === 'string' ? route.query.redirect : '/member');
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="card auth-card">
    <h2>登录</h2>
    <p class="hint">还没有账号？<RouterLink to="/member/register">立即注册</RouterLink></p>
    <div v-if="error" class="form-error">{{ error }}</div>
    <form @submit.prevent="submit">
      <div class="field">
        <label>用户名</label>
        <input v-model="username" autocomplete="username" placeholder="请输入用户名" />
      </div>
      <div class="field">
        <label>密码</label>
        <input v-model="password" type="password" autocomplete="current-password" placeholder="请输入密码" />
      </div>
      <button class="btn" type="submit" :disabled="loading" style="width: 100%">
        {{ loading ? '登录中…' : '登录' }}
      </button>
    </form>
  </div>
</template>
