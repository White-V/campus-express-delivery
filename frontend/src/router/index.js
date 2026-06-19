import { createRouter, createWebHashHistory } from 'vue-router';
import { useUserStore } from '../stores/user';

const routes = [
  { path: '/login', name: 'Login', component: () => import('../views/Login.vue'), meta: { guest: true } },
  { path: '/register', name: 'Register', component: () => import('../views/Register.vue'), meta: { guest: true } },
  {
    path: '/',
    component: () => import('../views/Layout.vue'),
    redirect: '/home',
    children: [
      { path: 'home', name: 'Home', component: () => import('../views/Home.vue'), meta: { title: '首页' } },
      { path: 'publish', name: 'Publish', component: () => import('../views/Publish.vue'), meta: { title: '发布订单', roles: ['user', 'admin'] } },
      { path: 'orders', name: 'Orders', component: () => import('../views/Orders.vue'), meta: { title: '我的订单' } },
      { path: 'delivery', name: 'Delivery', component: () => import('../views/Delivery.vue'), meta: { title: '配送任务', roles: ['rider', 'admin'] } },
      { path: 'profile', name: 'Profile', component: () => import('../views/Profile.vue'), meta: { title: '个人中心' } },
      { path: 'order/:id', name: 'OrderDetail', component: () => import('../views/OrderDetail.vue'), meta: { title: '订单详情' } }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/home' }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  if (to.meta?.guest) {
    if (userStore.isLoggedIn) return next('/home');
    return next();
  }
  if (!userStore.isLoggedIn) return next('/login');
  if (to.meta?.roles && to.meta.roles.length && !to.meta.roles.includes(userStore.role)) {
    if (userStore.role === 'rider') return next('/delivery');
    return next('/home');
  }
  next();
});

export default router;
