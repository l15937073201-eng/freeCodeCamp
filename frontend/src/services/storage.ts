import Taro from '@tarojs/taro'
import type { User, CheckIn, CurrentUser, SportType, Todo } from '../types'

// 数据键值（本地存储）
const KEY_USERS = 'sportapp_users'
const KEY_CURRENT_USER = 'sportapp_current_user'
const KEY_CHECKINS = 'sportapp_checkins'
const KEY_TODOS = 'sportapp_todos'

// ============ 工具 ============
function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function today(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// ============ 用户 ============
export function getUsers(): User[] {
  return Taro.getStorageSync(KEY_USERS) || []
}

function saveUsers(users: User[]): void {
  Taro.setStorageSync(KEY_USERS, users)
}

export function getCurrentUser(): CurrentUser | null {
  return Taro.getStorageSync(KEY_CURRENT_USER) || null
}

export function setCurrentUser(user: CurrentUser | null): void {
  if (user) {
    Taro.setStorageSync(KEY_CURRENT_USER, user)
  } else {
    Taro.removeStorageSync(KEY_CURRENT_USER)
  }
}

/**
 * 注册：用户名不能重复（大小写不敏感）
 * 返回新创建的 CurrentUser 或错误信息
 */
export function register(username: string, password: string):
  | { ok: true; user: CurrentUser }
  | { ok: false; message: string } {
  const name = username.trim()
  if (!name) return { ok: false, message: '请输入用户名' }
  if (name.length < 2) return { ok: false, message: '用户名至少 2 个字符' }
  if (name.length > 12) return { ok: false, message: '用户名最长 12 个字符' }
  if (!password || password.length < 4) return { ok: false, message: '密码至少 4 位' }

  const users = getUsers()
  const exists = users.some((u) => u.username.toLowerCase() === name.toLowerCase())
  if (exists) return { ok: false, message: '用户名已被注册' }

  const newUser: User = {
    id: uid(),
    username: name,
    password,
    createdAt: Date.now(),
  }
  saveUsers([...users, newUser])

  const current: CurrentUser = {
    id: newUser.id,
    username: newUser.username,
    createdAt: newUser.createdAt,
  }
  setCurrentUser(current)
  return { ok: true, user: current }
}

/**
 * 登录：用户名 + 密码匹配
 */
export function login(username: string, password: string):
  | { ok: true; user: CurrentUser }
  | { ok: false; message: string } {
  const name = username.trim()
  if (!name || !password) return { ok: false, message: '请输入用户名和密码' }

  const users = getUsers()
  const found = users.find(
    (u) => u.username.toLowerCase() === name.toLowerCase() && u.password === password
  )
  if (!found) return { ok: false, message: '用户名或密码错误' }

  const current: CurrentUser = {
    id: found.id,
    username: found.username,
    createdAt: found.createdAt,
  }
  setCurrentUser(current)
  return { ok: true, user: current }
}

export function logout(): void {
  setCurrentUser(null)
}

// ============ 打卡记录 ============
export function getCheckIns(): CheckIn[] {
  return Taro.getStorageSync(KEY_CHECKINS) || []
}

function saveCheckIns(list: CheckIn[]): void {
  Taro.setStorageSync(KEY_CHECKINS, list)
}

export function getMyCheckIns(userId: string): CheckIn[] {
  return getCheckIns()
    .filter((c) => c.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt)
}

export function addCheckIn(input: {
  userId: string
  sportType: SportType
  duration: number
  distance: number
  calories: number
  note?: string
}): CheckIn {
  const list = getCheckIns()
  const newItem: CheckIn = {
    id: uid(),
    userId: input.userId,
    sportType: input.sportType,
    date: today(),
    duration: Math.max(0, Math.round(input.duration)),
    distance: Math.max(0, Math.round(input.distance * 10) / 10),
    calories: Math.max(0, Math.round(input.calories)),
    note: (input.note || '').trim(),
    createdAt: Date.now(),
  }
  saveCheckIns([...list, newItem])
  return newItem
}

export function deleteCheckIn(id: string): void {
  const list = getCheckIns().filter((c) => c.id !== id)
  saveCheckIns(list)
}

// ============ 统计 ============
export interface Stats {
  todayCount: number
  weekCount: number
  weekDuration: number
  weekCalories: number
  monthCount: number
  monthDuration: number
  monthCalories: number
  totalCount: number
  totalDuration: number
  totalDistance: number
  totalCalories: number
  // 按运动类型分布
  sportBreakdown: Array<{ sportType: SportType; count: number }>
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function startOfWeek(d: Date): Date {
  // 周一作为一周开始
  const day = d.getDay() // 0=周日
  const diff = day === 0 ? 6 : day - 1
  const start = new Date(d)
  start.setDate(d.getDate() - diff)
  return startOfDay(start)
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

export function computeStats(userId: string): Stats {
  const now = new Date()
  const todayStart = startOfDay(now).getTime()
  const weekStart = startOfWeek(now).getTime()
  const monthStart = startOfMonth(now).getTime()

  const my = getMyCheckIns(userId)

  let todayCount = 0
  let weekCount = 0, weekDuration = 0, weekCalories = 0
  let monthCount = 0, monthDuration = 0, monthCalories = 0
  let totalCount = 0, totalDuration = 0, totalDistance = 0, totalCalories = 0
  const sportMap = new Map<SportType, number>()

  for (const c of my) {
    totalCount += 1
    totalDuration += c.duration
    totalDistance += c.distance
    totalCalories += c.calories
    sportMap.set(c.sportType, (sportMap.get(c.sportType) || 0) + 1)

    if (c.createdAt >= todayStart) todayCount += 1
    if (c.createdAt >= weekStart) {
      weekCount += 1
      weekDuration += c.duration
      weekCalories += c.calories
    }
    if (c.createdAt >= monthStart) {
      monthCount += 1
      monthDuration += c.duration
      monthCalories += c.calories
    }
  }

  const sportBreakdown = Array.from(sportMap.entries())
    .map(([sportType, count]) => ({ sportType, count }))
    .sort((a, b) => b.count - a.count)

  return {
    todayCount,
    weekCount,
    weekDuration,
    weekCalories,
    monthCount,
    monthDuration,
    monthCalories,
    totalCount,
    totalDuration,
    totalDistance,
    totalCalories,
    sportBreakdown,
  }
}

/**
 * 获取所有用户的最近打卡（用于动态 Feed）
 */
export function getRecentCheckIns(limit = 20): Array<CheckIn & { username: string }> {
  const users = getUsers()
  const userMap = new Map(users.map((u) => [u.id, u.username]))
  return getCheckIns()
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, limit)
    .map((c) => ({ ...c, username: userMap.get(c.userId) || '匿名' }))
}

// ============ 待办清单 ============
export function getTodos(): Todo[] {
  return Taro.getStorageSync(KEY_TODOS) || []
}

function saveTodos(list: Todo[]): void {
  Taro.setStorageSync(KEY_TODOS, list)
}

/**
 * 获取某用户的所有待办（未完成在前，按创建时间倒序；已完成按完成时间倒序）
 */
export function getMyTodos(userId: string): Todo[] {
  const list = getTodos().filter((t) => t.userId === userId)
  const pending = list
    .filter((t) => !t.completed)
    .sort((a, b) => b.createdAt - a.createdAt)
  const done = list
    .filter((t) => t.completed)
    .sort((a, b) => b.completedAt - a.completedAt)
  return [...pending, ...done]
}

/**
 * 添加待办
 */
export function addTodo(userId: string, title: string): Todo | null {
  const text = title.trim()
  if (!text) return null
  const list = getTodos()
  const newTodo: Todo = {
    id: uid(),
    userId,
    title: text,
    completed: false,
    createdAt: Date.now(),
    completedAt: 0,
  }
  saveTodos([...list, newTodo])
  return newTodo
}

/**
 * 切换待办完成状态
 */
export function toggleTodo(id: string): void {
  const list = getTodos()
  const idx = list.findIndex((t) => t.id === id)
  if (idx === -1) return
  const item = list[idx]
  list[idx] = {
    ...item,
    completed: !item.completed,
    completedAt: !item.completed ? Date.now() : 0,
  }
  saveTodos(list)
}

/**
 * 删除待办
 */
export function deleteTodo(id: string): void {
  const list = getTodos().filter((t) => t.id !== id)
  saveTodos(list)
}

/**
 * 清空某用户的所有已完成待办
 */
export function clearCompletedTodos(userId: string): void {
  const list = getTodos().filter((t) => !(t.userId === userId && t.completed))
  saveTodos(list)
}

/**
 * 获取某用户的待办统计
 */
export function getTodoStats(userId: string): {
  total: number
  completed: number
  pending: number
  todayCompleted: number
} {
  const my = getTodos().filter((t) => t.userId === userId)
  const todayStart = startOfDay(new Date()).getTime()
  let completed = 0
  let todayCompleted = 0
  for (const t of my) {
    if (t.completed) {
      completed += 1
      if (t.completedAt >= todayStart) todayCompleted += 1
    }
  }
  return {
    total: my.length,
    completed,
    pending: my.length - completed,
    todayCompleted,
  }
}
