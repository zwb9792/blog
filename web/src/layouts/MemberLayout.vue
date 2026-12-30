<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { auth } from '../store.js';

const router = useRouter();
const initial = computed(() => (auth.user?.nickname || auth.user?.username || '?').slice(0, 1));

function logout() {
  auth.clear();
  router.push('/member');
}
</script>

<template>
  <div>
    <header class="app-header">
      <div class="inner">
        <RouterLink to="/" class="brand"><span>P</span>REFACE · 会员中心</RouterLink>
        <nav class="nav">
          <RouterLink to="/member">首页</RouterLink>
          <RouterLink to="/member/messages">留言中心</RouterLink>
          <template v-if="auth.loggedIn">
            <span class="user-chip">
              <span class="avatar">{{ initial }}</span>
              <span>{{ auth.user.nickname }}</span>
            </span>
            <button class="btn ghost" @click="logout">退出</button>
          </template>
          <template v-else>
            <RouterLink to="/member/login">登录</RouterLink>
            <RouterLink to="/member/register" class="btn">注册</RouterLink>
          </template>
        </nav>
      </div>
    </header>

    <main class="container">
      <RouterView />
    </main>

    <footer class="app-footer">
      <RouterLink to="/">← 返回作品集门户</RouterLink>
    </footer>
  </div>
</template>
