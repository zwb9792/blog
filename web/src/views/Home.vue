<script setup>
import { auth } from '../store.js';
</script>

<template>
  <div class="card hero">
    <template v-if="auth.loggedIn">
      <h1>你好，{{ auth.user.nickname }} 👋</h1>
      <p>已登录为 {{ auth.user.username }}<template v-if="auth.user.role === 'admin'">（管理员）</template>，可以发表留言了。</p>
      <RouterLink to="/member/messages" class="btn">进入留言中心</RouterLink>
    </template>
    <template v-else>
      <h1>欢迎来到会员中心</h1>
      <p>注册账号即可在作品集站点留言互动。</p>
      <div class="form-actions" style="justify-content: center">
        <RouterLink to="/member/login" class="btn">登录</RouterLink>
        <RouterLink to="/member/register" class="btn ghost">免费注册</RouterLink>
      </div>
    </template>

    <div class="feature-grid">
      <div class="card feature">
        <h3>账户体系</h3>
        <p>用户名注册 / 登录，密码使用 bcrypt 加密存储，服务端不存明文。</p>
      </div>
      <div class="card feature">
        <h3>JWT 鉴权</h3>
        <p>登录签发 Token，接口通过 Bearer 校验身份，7 天有效。</p>
      </div>
      <div class="card feature">
        <h3>SQLite 持久化</h3>
        <p>用户与留言存储在 server/data/blog.db，无需安装数据库服务。</p>
      </div>
    </div>
  </div>
</template>
