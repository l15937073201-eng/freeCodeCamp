import { useEffect, useState } from 'react'
import Taro from '@tarojs/taro'
import { getCurrentUser, setCurrentUser } from '../services/storage'
import type { CurrentUser } from '../types'

/**
 * 获取当前登录用户，如果未登录则跳转到登录页。
 * 返回当前用户；刷新时从 storage 同步。
 */
export function useAuth(): CurrentUser | null {
  const [user, setUser] = useState<CurrentUser | null>(() => getCurrentUser())

  useEffect(() => {
    const current = getCurrentUser()
    if (!current) {
      Taro.redirectTo({ url: '/pages/login/index' })
      return
    }
    setUser(current)
  }, [])

  return user
}

/**
 * 强制刷新当前用户（登录/注册成功后调用）
 */
export function refreshAuth(): CurrentUser | null {
  const u = getCurrentUser()
  return u
}

export { setCurrentUser }
