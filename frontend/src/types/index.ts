// 运动打卡小程序 —— 核心类型定义

export type SportType =
  | 'running'
  | 'fitness'
  | 'swimming'
  | 'cycling'
  | 'yoga'
  | 'hiking'
  | 'basketball'
  | 'badminton'

export interface User {
  id: string
  username: string
  // 简单本地演示：密码不做哈希，仅用于登录比对
  password: string
  createdAt: number
}

export interface CheckIn {
  id: string
  userId: string
  sportType: SportType
  // ISO 日期，如 '2026-07-22'
  date: string
  // 时长（分钟）
  duration: number
  // 距离（公里），非距离类运动可为 0
  distance: number
  // 消耗卡路里
  calories: number
  // 备注
  note: string
  createdAt: number
}

export interface CurrentUser extends Pick<User, 'id' | 'username' | 'createdAt'> {}

// ============ 待办清单 ============
export interface Todo {
  id: string
  userId: string
  // 待办内容
  title: string
  // 是否完成
  completed: boolean
  createdAt: number
  // 完成时间（未完成时为 0）
  completedAt: number
}
