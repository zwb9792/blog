<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, auth } from '../store.js';

const router = useRouter();

const username = ref('');
const nickname = ref('');
const password = ref('');
const confirm = ref('');
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  if (password.value !== confirm.value) {
    error.value = '两次输入的密码不一致';
    return;
  }
  loading.value = true;
  try {
    const data = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: username.value.trim(),
        nickname: nickname.value.trim(),
        password: password.value
      })
    });
    auth.setSession(data.token, data.user);
    router.push('/member');
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="card auth-card">
    <h2>注册</h2>
    <p class="hint">已有账号？<RouterLink to="/member/login">去登录</RouterLink></p>
    <div v-if="error" class="form-error">{{ error }}</div>
    <form @submit.prevent="submit">
      <div class="field">
        <label>用户名（3-20 位字母/数字/下划线/中文）</label>
        <input v-model="username" autocomplete="username" placeholder="用于登录" />
      </div>
      <div class="field">
        <label>昵称（选填，默认同用户名）</label>
        <input v-model="nickname" placeholder="留言时显示的名字" />
      </div>
      <div class="field">
        <label>密码（至少 6 位）</label>
        <input v-model="password" type="password" autocomplete="new-password" placeholder="请输入密码" />
      </div>
      <div class="field">
        <label>确认密码</label>
        <input v-model="confirm" type="password" autocomplete="new-password" placeholder="再输一遍密码" />
      </div>
      <button class="btn" type="submit" :disabled="loading" style="width: 100%">
        {{ loading ? '注册中…' : '注册并登录' }}
      </button>
    </form>
  </div>
</template>
