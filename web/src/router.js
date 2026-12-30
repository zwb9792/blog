import { createRouter, createWebHistory } from 'vue-router';
import { auth } from './store.js';
import Portal from './views/Portal.vue';
import Resume from './views/Resume.vue';
import MemberLayout from './layouts/MemberLayout.vue';
import Home from './views/Home.vue';
import Login from './views/Login.vue';
import Register from './views/Register.vue';
import Messages from './views/Messages.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'portal', component: Portal },
    { path: '/resume', name: 'resume', component: Resume },
    {
      path: '/member',
      name: 'member',
      component: MemberLayout,
      children: [
        { path: '', name: 'home', component: Home },
        { path: 'login', name: 'login', component: Login },
        { path: 'register', name: 'register', component: Register },
        { path: 'messages', name: 'messages', component: Messages, meta: { requiresAuth: true } }
      ]
    },
    { path: '/login', redirect: '/member/login' },
    { path: '/register', redirect: '/member/register' },
    { path: '/messages', redirect: '/member/messages' },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0 };
  }
});

router.beforeEach((to) => {
  document.title =
    to.name === 'portal'
      ? 'Preface - Vincent 的个人作品集'
      : to.name === 'resume'
        ? '文斌个人简历 - Vincent'
        : '会员中心 - My Blog';
  if (to.meta.requiresAuth && !auth.loggedIn) {
    return { path: '/member/login', query: { redirect: to.fullPath } };
  }
  if ((to.name === 'login' || to.name === 'register') && auth.loggedIn) {
    return '/member';
  }
});

export default router;
