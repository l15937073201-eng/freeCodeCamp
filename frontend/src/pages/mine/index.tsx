import { useEffect, useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useAuth } from '../../hooks/useAuth'
import { computeStats, getMyCheckIns, logout } from '../../services/storage'
import { getSportMeta } from '../../services/sports'
import TabBar from '../../components/TabBar'
import type { Stats } from '../../services/storage'
import type { CheckIn } from '../../types'
import './index.css'

function formatDate(ts: number): string {
  const d = new Date(ts)
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function MinePage() {
  const user = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [history, setHistory] = useState<CheckIn[]>([])
  const [refreshKey, setRefreshKey] = useState(0)

  useDidShow(() => setRefreshKey((k) => k + 1))

  useEffect(() => {
    if (!user) return
    setStats(computeStats(user.id))
    setHistory(getMyCheckIns(user.id))
  }, [user, refreshKey])

  function handleLogout() {
    Taro.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          logout()
          Taro.redirectTo({ url: '/pages/login/index' })
        }
      },
    })
  }

  if (!user || !stats) {
    return <View className='mine-page'><View className='placeholder' /></View>
  }

  const topSports = stats.sportBreakdown.slice(0, 4)

  return (
    <ScrollView scrollY className='mine-scroll'>
      <View className='mine-page'>
        {/* 用户卡 */}
        <View className='profile-card'>
          <View className='profile-card__avatar'>
            <Text className='profile-card__avatar-text'>
              {user.username.slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <View className='profile-card__info'>
            <Text className='profile-card__name'>{user.username}</Text>
            <Text className='profile-card__meta'>累计打卡 {stats.totalCount} 次</Text>
          </View>
        </View>

        {/* 核心统计 —— 大数字卡 */}
        <View className='stat-hero'>
          <View className='stat-hero__item'>
            <Text className='stat-hero__num'>{stats.monthCount}</Text>
            <Text className='stat-hero__label'>本月打卡</Text>
          </View>
          <View className='stat-hero__divider' />
          <View className='stat-hero__item'>
            <Text className='stat-hero__num'>{stats.monthDuration}</Text>
            <Text className='stat-hero__label'>本月时长(分)</Text>
          </View>
          <View className='stat-hero__divider' />
          <View className='stat-hero__item'>
            <Text className='stat-hero__num'>{stats.monthCalories}</Text>
            <Text className='stat-hero__label'>本月消耗(千卡)</Text>
          </View>
        </View>

        {/* 本周 / 累计 */}
        <View className='section'>
          <Text className='section__title'>本周表现</Text>
          <View className='stat-row'>
            <View className='stat-cell'>
              <Text className='stat-cell__num'>{stats.weekCount}</Text>
              <Text className='stat-cell__label'>打卡次数</Text>
            </View>
            <View className='stat-cell'>
              <Text className='stat-cell__num'>{stats.weekDuration}</Text>
              <Text className='stat-cell__label'>时长(分)</Text>
            </View>
            <View className='stat-cell'>
              <Text className='stat-cell__num'>{stats.weekCalories}</Text>
              <Text className='stat-cell__label'>消耗(千卡)</Text>
            </View>
          </View>
        </View>

        <View className='section'>
          <Text className='section__title'>累计数据</Text>
          <View className='stat-row'>
            <View className='stat-cell'>
              <Text className='stat-cell__num'>{stats.totalCount}</Text>
              <Text className='stat-cell__label'>总次数</Text>
            </View>
            <View className='stat-cell'>
              <Text className='stat-cell__num'>{stats.totalDistance.toFixed(1)}</Text>
              <Text className='stat-cell__label'>总公里</Text>
            </View>
            <View className='stat-cell'>
              <Text className='stat-cell__num'>{stats.totalCalories}</Text>
              <Text className='stat-cell__label'>总千卡</Text>
            </View>
          </View>
        </View>

        {/* 偏好运动 */}
        {topSports.length > 0 && (
          <View className='section'>
            <Text className='section__title'>最常做的运动</Text>
            <View className='pref-list'>
              {topSports.map((s, idx) => {
                const meta = getSportMeta(s.sportType)
                const pct = stats.totalCount > 0
                  ? Math.round((s.count / stats.totalCount) * 100)
                  : 0
                return (
                  <View key={s.sportType} className='pref-item'>
                    <View className='pref-item__left'>
                      <Text className='pref-item__rank'>0{idx + 1}</Text>
                      <Text className='pref-item__emoji'>{meta.emoji}</Text>
                      <Text className='pref-item__name'>{meta.name}</Text>
                    </View>
                    <View className='pref-item__right'>
                      <View className='pref-item__bar'>
                        <View
                          className='pref-item__fill'
                          style={{ width: `${pct}%`, background: meta.color }}
                        />
                      </View>
                      <Text className='pref-item__count'>{s.count} 次</Text>
                    </View>
                  </View>
                )
              })}
            </View>
          </View>
        )}

        {/* 历史记录 */}
        <View className='section'>
          <View className='section__title-row'>
            <Text className='section__title'>打卡历史</Text>
            <Text className='section__count'>共 {history.length} 条</Text>
          </View>

          {history.length === 0 ? (
            <View className='empty-state'>
              <Text className='empty-state__emoji'>📝</Text>
              <Text className='empty-state__text'>还没有打卡记录</Text>
              <Text className='empty-state__hint'>快去完成第一次打卡吧</Text>
              <View
                className='empty-state__btn'
                hoverClass='empty-state__btn--hover'
                onClick={() => Taro.redirectTo({ url: '/pages/checkin/index' })}
              >
                <Text className='empty-state__btn-text'>去打卡</Text>
              </View>
            </View>
          ) : (
            <View className='history-list'>
              {history.map((item) => {
                const meta = getSportMeta(item.sportType)
                return (
                  <View
                    key={item.id}
                    className='history-item'
                    hoverClass='history-item--hover'
                    onClick={() =>
                      Taro.navigateTo({
                        url: `/pages/history/index?id=${item.id}`,
                      })
                    }
                  >
                    <View
                      className='history-item__icon'
                      style={{ background: `${meta.color}20`, color: meta.color }}
                    >
                      <Text>{meta.emoji}</Text>
                    </View>
                    <View className='history-item__body'>
                      <View className='history-item__row'>
                        <Text className='history-item__sport'>{meta.name}</Text>
                        <Text className='history-item__time'>{formatDate(item.createdAt)}</Text>
                      </View>
                      <View className='history-item__row'>
                        <Text className='history-item__metric'>
                          {item.duration} 分钟
                          {item.distance > 0 ? ` · ${item.distance} 公里` : ''}
                          {item.calories > 0 ? ` · ${item.calories} 千卡` : ''}
                        </Text>
                      </View>
                      {item.note ? (
                        <Text className='history-item__note'>「{item.note}」</Text>
                      ) : null}
                    </View>
                  </View>
                )
              })}
            </View>
          )}
        </View>

        {/* 退出 */}
        <View
          className='logout-btn'
          hoverClass='logout-btn--hover'
          onClick={handleLogout}
        >
          <Text className='logout-btn__text'>退出登录</Text>
        </View>
      </View>
      <TabBar current='/pages/mine/index' />
    </ScrollView>
  )
}
