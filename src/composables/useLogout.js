/**********************************
 * @Author: Ronnie Zhang
 * @LastEditor: Ronnie Zhang
 * @LastEditTime: 2023/12/05 21:22:49
 * @Email: zclzone@outlook.com
 * Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 **********************************/

import api from '@/api'
import { useAuthStore } from '@/store'

export function useLogout() {
  const authStore = useAuthStore()

  async function logout(message = '已退出登录') {
    try {
      await api.logout()
    }
    catch (error) {
      console.error(error)
    }
    authStore.logout()
    $message.success(message)
  }

  return {
    logout,
  }
}
