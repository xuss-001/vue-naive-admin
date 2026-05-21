/**********************************
 * @Author: Ronnie Zhang
 * @LastEditor: Ronnie Zhang
 * @LastEditTime: 2023/12/05 21:25:07
 * @Email: zclzone@outlook.com
 * Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 **********************************/

import api from '@/api'
import { useAuthStore, usePermissionStore, useUserStore } from '@/store'
import { getPermissions, getUserInfo } from '@/store/helper'

const WHITE_LIST = ['/login', '/404']
export function createPermissionGuard(router) {
  router.beforeEach(async (to) => {
    const authStore = useAuthStore()
    const token = authStore.accessToken

    /** 没有token */
    if (!token) {
      if (WHITE_LIST.includes(to.path))
        return true
      return { path: 'login', query: { ...to.query, redirect: to.path } }
    }

    // 有token的情况
    if (to.path === '/login')
      return { path: '/' }
    if (WHITE_LIST.includes(to.path))
      return true

    const userStore = useUserStore()
    const permissionStore = usePermissionStore()
    if (!userStore.userInfo) {
      try {
        const [user, permissions] = await Promise.all([getUserInfo(), getPermissions()])
        if (!user) {
          window.$message?.warning?.('用户信息获取失败，部分功能可能不可用')
          userStore.setUser({
            id: undefined,
            username: undefined,
            avatar: undefined,
            nickName: undefined,
            gender: undefined,
            address: undefined,
            email: undefined,
            roles: [],
            currentRole: {},
          })
        }
        else {
          userStore.setUser(user)
        }
        permissionStore.setPermissions(permissions)
        const routeComponents = import.meta.glob('@/views/**/*.vue')
        permissionStore.accessRoutes.forEach((route) => {
          route.component = routeComponents[route.component] || undefined
          !router.hasRoute(route.name) && router.addRoute(route)
        })
        return { ...to, replace: true }
      }
      catch (error) {
        console.error('Permission guard error while loading user info and permissions:', error)
        const authStore = useAuthStore()
        if ([401, 11007, 11008].includes(error?.code)) {
          authStore.resetLoginState()
          window.$message?.error?.('登录已过期，请重新登录')
          return { path: '/login', query: { redirect: to.fullPath } }
        }
        window.$message?.error?.(error?.message || '获取用户信息失败，请刷新重试')
        return true
      }
    }

    const routes = router.getRoutes()
    if (routes.find(route => route.name === to.name))
      return true

    // 判断是无权限还是404
    const { data: hasMenu } = await api.validateMenuPath(to.path)
    return hasMenu
      ? { name: '403', query: { path: to.fullPath }, state: { from: 'permission-guard' } }
      : { name: '404', query: { path: to.fullPath } }
  })
}
