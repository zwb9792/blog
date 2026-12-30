import { reactive } from 'vue';

const saved = JSON.parse(localStorage.getItem('member_auth') || 'null');

export const auth = reactive({
  token: saved?.token || '',
  user: saved?.user || null,
  get loggedIn() {
    return !!this.token;
  },
  setSession(token, user) {
    this.token = token;
    this.user = user;
    localStorage.setItem('member_auth', JSON.stringify({ token, user }));
  },
  clear() {
    this.token = '';
    this.user = null;
    localStorage.removeItem('member_auth');
  }
});

export async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
      ...options.headers
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && auth.token) {
      auth.clear();
    }
    throw new Error(data.message || `请求失败（${res.status}）`);
  }
  return data;
}
