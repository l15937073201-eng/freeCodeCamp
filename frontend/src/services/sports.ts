import type { SportType } from '../types'

// 运动类型配置：图标 emoji + 名称 + 默认卡路里/小时
export interface SportMeta {
  type: SportType
  name: string
  emoji: string
  // 每小时消耗的平均卡路里（用于估算）
  kcalPerHour: number
  // 是否为距离类运动
  isDistance: boolean
  color: string
}

export const SPORT_LIST: SportMeta[] = [
  { type: 'running',    name: '跑步', emoji: '🏃', kcalPerHour: 600, isDistance: true,  color: '#ff6b35' },
  { type: 'cycling',    name: '骑行', emoji: '🚴', kcalPerHour: 500, isDistance: true,  color: '#3b82f6' },
  { type: 'swimming',   name: '游泳', emoji: '🏊', kcalPerHour: 550, isDistance: true,  color: '#00b8a9' },
  { type: 'hiking',     name: '徒步', emoji: '🥾', kcalPerHour: 400, isDistance: true,  color: '#84cc16' },
  { type: 'fitness',    name: '健身', emoji: '💪', kcalPerHour: 450, isDistance: false, color: '#ef4444' },
  { type: 'yoga',       name: '瑜伽', emoji: '🧘', kcalPerHour: 250, isDistance: false, color: '#a855f7' },
  { type: 'basketball', name: '篮球', emoji: '🏀', kcalPerHour: 500, isDistance: false, color: '#f59e0b' },
  { type: 'badminton',  name: '羽毛球', emoji: '🏸', kcalPerHour: 400, isDistance: false, color: '#10b981' },
]

export function getSportMeta(type: SportType): SportMeta {
  return SPORT_LIST.find((s) => s.type === type) ?? SPORT_LIST[0]
}
