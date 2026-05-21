import { cloneDeep } from 'lodash-es'
import api from '@/api'
import { basePermissions } from '@/settings'

const AUTH_ERROR_CODES = [401, 11007, 11008]

export async function getUserInfo() {
  try {
    const res = await api.getUser()
    const { id, username, profile, roles, currentRole } = res.data || {}
    return {
      id,
      username,
      avatar: profile?.avatar,
      nickName: profile?.nickName,
      gender: profile?.gender,
      address: profile?.address,
      email: profile?.email,
      roles,
      currentRole,
    }
  }
  catch (error) {
    console.error('Failed to get user info:', error)
    if (AUTH_ERROR_CODES.includes(error?.code)) {
      throw error
    }
    window.$message?.error?.(`获取用户信息失败：${error?.message || '未知错误'}`)
    return null
  }
}

export async function getPermissions() {
  let asyncPermissions = []
  try {
    const res = await api.getRolePermissions()
    asyncPermissions = res?.data || []
  }
  catch (error) {
    console.error(error)
    if (AUTH_ERROR_CODES.includes(error?.code)) {
      throw error
    }
    window.$message?.error?.(`获取权限列表失败：${error?.message || '未知错误'}`)
  }
  return cloneDeep(basePermissions).concat(asyncPermissions)
}
