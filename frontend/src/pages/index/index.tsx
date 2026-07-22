import { useEffect, useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useAuth } from '../../hooks/useAuth'
import { getRecentCheckIns, computeStats, getMyCheckIns } from '../../services/storage'
import { getSportMeta } from '../../services/sports'
import TabBar from '../../components/TabBar'
import type { CheckIn } from '../../types'
import './index.css'

type FeedItem = CheckIn & { username: string; isSelf: boolean }

function formatRelative(ts: number): string {
  const diff = Date.now() - ts
  const m = Math.floor(diff / 60000)
  if (m < 1) return '刚刚'
  if (m < 60) return `${m} 分钟前`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} 小时前`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d} 天前`
  const date = new Date(ts)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

export default function HomePage() {
  const user = useAuth()
  const [feed, setFeed] = useState<FeedItem[]>([])
  const [todayCount, setTodayCount] = useState(0)
  const [weekCount, setWeekCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useDidShow(() => {
    // 每次页面显示（从打卡页回来）时刷新
    setRefreshKey((k) => k + 1)
  })

  useEffect(() => {
    if (!user) return
    setLoading(true)
    try {
      const stats = computeStats(user.id)
      setTodayCount(stats.todayCount)
      setWeekCount(stats.weekCount)

      // Feed: 自己的 + 别人的，混合排序，最多 30 条
      const all = getRecentCheckIns(30).map((c) => ({
        ...c,
        isSelf: c.userId === user.id,
      }))
      setFeed(all)
    } finally {
      setLoading(false)
    }
  }, [user, refreshKey])

  if (!user) {
    return <View className='home-page'><View className='placeholder' /></View>
  }

  const myRecent = getMyCheckIns(user.id).slice(0, 1)
  const lastCheckin = myRecent[0]
  const todayChecked = todayCount > 0

  return (
    <ScrollView scrollY className='home-scroll'>
      <View className='home-page'>
        {/* 顶部欢迎 */}
        <View className='hero'>
          <View className='hero__text'>
            <Text className='hero__greeting'>
              {todayChecked ? '今天已打卡 🎉' : '今天，动起来'}
            </Text>
            <Text className='hero__name'>{user.username}</Text>
          </View>
          <View
            className='hero__avatar'
            hoverClass='hero__avatar--hover'
            onClick={() => Taro.redirectTo({ url: '/pages/mine/index' })}
          >
            <Text className='hero__avatar-text'>
              {user.username.slice(0, 1).toUpperCase()}
            </Text>
          </View>
        </View>

        {/* 快捷统计 */}
        <View className='quick-stats'>
          <View className='quick-stat'>
            <Text className='quick-stat__num'>{todayCount}</Text>
            <Text className='quick-stat__label'>今日打卡</Text>
          </View>
          <View className='quick-stat quick-stat--accent'>
            <Text className='quick-stat__num'>{weekCount}</Text>
            <Text className='quick-stat__label'>本周打卡</Text>
          </View>
          <View
            className='quick-stat quick-stat--cta'
            hoverClass='quick-stat--hover'
            onClick={() => Taro.redirectTo({ url: '/pages/checkin/index' })}
          >
            <Text className='quick-stat__emoji'>⚡</Text>
            <Text className='quick-stat__label'>立即打卡</Text>
          </View>
        </View>

        {/* 动态 Feed */}
        <View className='section-header'>
          <Text className='section-title'>动态</Text>
          <Text className='section-desc'>看看大家都在做什么</Text>
        </View>

        {loading ? (
          <View className='empty-state'>
            <Text className='empty-state__emoji'>⏳</Text>
            <Text className='empty-state__text'>正在加载动态…</Text>
          </View>
        ) : feed.length === 0 ? (
          <View className='empty-state'>
            <Text className='empty-state__emoji'>🌱</Text>
            <Text className='empty-state__text'>还没有动态</Text>
            <Text className='empty-state__hint'>完成第一次打卡，开启你的运动之旅</Text>
            <View
              className='empty-state__btn'
              hoverClass='empty-state__btn--hover'
              onClick={() => Taro.redirectTo({ url: '/pages/checkin/index' })}
            >
              <Text className='empty-state__btn-text'>去打卡</Text>
            </View>
          </View>
        ) : (
          <View className='feed'>
            {feed.map((item) => {
              const meta = getSportMeta(item.sportType)
              return (
                <View
                  key={item.id}
                  className='feed-card'
                  hoverClass='feed-card--hover'
                  onClick={() =>
                    Taro.navigateTo({
                      url: `/pages/history/index?id=${item.id}`,
                    })
                  }
                >
                  <View className='feed-card__left'>
                    <View
                      className='feed-card__emoji'
                      style={{ background: `${meta.color}20`, color: meta.color }}
                    >
                      <Text>{meta.emoji}</Text>
                    </View>
                  </View>
                  <View className='feed-card__body'>
                    <View className='feed-card__row'>
                      <Text className='feed-card__user'>
                        {item.isSelf ? '我' : item.username}
                      </Text>
                      <Text className='feed-card__sport'>完成了 {meta.name}</Text>
                    </View>
                    <View className='feed-card__metrics'>
                      <Text className='feed-card__metric'>
                        <Text className='feed-card__metric-num'>{item.duration}</Text>
                        <Text className='feed-card__metric-unit'>分钟</Text>
                      </Text>
                      {item.distance > 0 && (
                        <Text className='feed-card__metric'>
                          <Text className='feed-card__metric-num'>{item.distance}</Text>
                          <Text className='feed-card__metric-unit'>公里</Text>
                        </Text>
                      )}
                      {item.calories > 0 && (
                        <Text className='feed-card__metric'>
                          <Text className='feed-card__metric-num'>{item.calories}</Text>
                          <Text className='feed-card__metric-unit'>千卡</Text>
                        </Text>
                      )}
                    </View>
                    {item.note ? (
                      <Text className='feed-card__note'>「{item.note}」</Text>
                    ) : null}
                    <Text className='feed-card__time'>
                      {formatRelative(item.createdAt)}
                      {item.isSelf && lastCheckin?.id === item.id && ' · 刚刚'}
                    </Text>
                  </View>
                </View>
              )
            })}
          </View>
        )}
      </View>
      <TabBar current='/pages/index/index' />
    </ScrollView>
  )
}
