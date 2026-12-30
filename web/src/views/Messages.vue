<script setup>
import { computed, onMounted, ref } from 'vue';
import { api, auth } from '../store.js';

const items = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = 10;
const content = ref('');
const error = ref('');
const loading = ref(false);
const posting = ref(false);

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)));
const remain = computed(() => 500 - content.value.length);

function canDelete(item) {
  return auth.user && (item.user_id === auth.user.id || auth.user.role === 'admin');
}

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const data = await api(`/api/messages?page=${page.value}&pageSize=${pageSize}`);
    items.value = data.items;
    total.value = data.total;
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}

async function post() {
  if (!content.value.trim()) return;
  posting.value = true;
  error.value = '';
  try {
    await api('/api/messages', {
      method: 'POST',
      body: JSON.stringify({ content: content.value })
    });
    content.value = '';
    page.value = 1;
    await load();
  } catch (e) {
    error.value = e.message;
  } finally {
    posting.value = false;
  }
}

async function remove(item) {
  if (!confirm('确定删除这条留言吗？')) return;
  try {
    await api(`/api/messages/${item.id}`, { method: 'DELETE' });
    if (items.value.length === 1 && page.value > 1) {
      page.value--;
    }
    await load();
  } catch (e) {
    error.value = e.message;
  }
}

function go(delta) {
  const next = page.value + delta;
  if (next >= 1 && next <= totalPages.value) {
    page.value = next;
    load();
  }
}

onMounted(load);
</script>

<template>
  <div>
    <div class="page-head">
      <h2>留言中心</h2>
      <span class="pagination" style="margin: 0">共 {{ total }} 条</span>
    </div>

    <div class="card composer">
      <div v-if="error" class="form-error">{{ error }}</div>
      <div class="field" style="margin-bottom: 0">
        <textarea
          v-model="content"
          maxlength="500"
          placeholder="写下你的留言…（登录用户才能发表）"
        ></textarea>
      </div>
      <div class="row">
        <span class="count">还可以输入 {{ remain }} 字</span>
        <button class="btn" :disabled="posting || !content.trim()" @click="post">
          {{ posting ? '发送中…' : '发表留言' }}
        </button>
      </div>
    </div>

    <div v-if="loading && !items.length" class="empty">加载中…</div>
    <div v-else-if="!items.length" class="empty">还没有留言，来抢沙发吧～</div>

    <div v-else class="msg-list">
      <div v-for="m in items" :key="m.id" class="msg-item">
        <div class="msg-meta">
          <span class="avatar" style="width: 22px; height: 22px; font-size: 11px">
            {{ (m.nickname || m.username).slice(0, 1) }}
          </span>
          <span class="name">{{ m.nickname }}</span>
          <span v-if="m.username === 'admin'" class="tag">官方</span>
          <span>{{ m.created_at }}</span>
        </div>
        <div class="msg-body">{{ m.content }}</div>
        <div v-if="canDelete(m)" class="msg-actions">
          <button @click="remove(m)">删除</button>
        </div>
      </div>
    </div>

    <div v-if="totalPages > 1" class="pagination">
      <button class="btn ghost" :disabled="page <= 1" @click="go(-1)">上一页</button>
      <span>{{ page }} / {{ totalPages }}</span>
      <button class="btn ghost" :disabled="page >= totalPages" @click="go(1)">下一页</button>
    </div>
  </div>
</template>
