import { useEffect, useState } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useAuth } from '../../hooks/useAuth'
import { getCheckIns, deleteCheckIn } from '../../services/storage'
import { getSportMeta } from '../../services/sports'
import type { CheckIn } from '../../types'
import './index.css'

export default function HistoryDetailPage() {
  const router = useRouter()
  const user = useAuth()
  const id = router.params.id || ''
  const [item, setItem] = useState<CheckIn | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const all = getCheckIns()
    const found = all.find((c) => c.id === id) || null
    if (!found) {
      setNotFound(true)
      return
    }
    setItem(found)
  }, [id])

  function handleDelete() {
    if (!item) return
    Taro.showModal({
      title: '删除记录',
      content: '确定要删除这条打卡记录吗？删除后不可恢复。',
      confirmColor: '#ef4444',
      success: (res) => {
        if (res.confirm) {
          deleteCheckIn(item.id)
          Taro.showToast({ title: '已删除', icon: 'success', duration: 1000 })
          setTimeout(() => Taro.navigateBack(), 600)
        }
      },
    })
  }

  if (notFound) {
    return (
      <View className='detail-page'>
        <View className='detail-empty'>
          <Text className='detail-empty__emoji'>🤷</Text>
          <Text className='detail-empty__text'>找不到这条记录</Text>
          <View
            className='detail-empty__btn'
            hoverClass='detail-empty__btn--hover'
            onClick={() => Taro.navigateBack()}
          >
            <Text className='detail-empty__btn-text'>返回</Text>
          </View>
        </View>
      </View>
    )
  }

  if (!item) {
    return (
      <View className='detail-page'>
        <View className='detail-loading'>
          <Text>加载中…</Text>
        </View>
      </View>
    )
  }

  const meta = getSportMeta(item.sportType)
  const date = new Date(item.createdAt)
  const dateStr = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  const timeStr = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  const isSelf = user && user.id === item.userId

  return (
    <View className='detail-page'>
      {/* Hero 区域 */}
      <View className='detail-hero' style={{ background: meta.color }}>
        <Text className='detail-hero__emoji'>{meta.emoji}</Text>
        <Text className='detail-hero__sport'>{meta.name}</Text>
        <Text className='detail-hero__date'>{dateStr} {timeStr}</Text>
      </View>

      {/* 数据卡 */}
      <View className='detail-card'>
        <View className='detail-metrics'>
          <View className='detail-metric'>
            <Text className='detail-metric__num'>{item.duration}</Text>
            <Text className='detail-metric__unit'>分钟</Text>
            <Text className='detail-metric__label'>时长</Text>
          </View>
          {item.distance > 0 && (
            <View className='detail-metric'>
              <Text className='detail-metric__num'>{item.distance}</Text>
              <Text className='detail-metric__unit'>公里</Text>
              <Text className='detail-metric__label'>距离</Text>
            </View>
          )}
          {item.calories > 0 && (
            <View className='detail-metric'>
              <Text className='detail-metric__num'>{item.calories}</Text>
              <Text className='detail-metric__unit'>千卡</Text>
              <Text className='detail-metric__label'>消耗</Text>
            </View>
          )}
        </View>

        {item.note ? (
          <View className='detail-note'>
            <Text className='detail-note__label'>备注</Text>
            <Text className='detail-note__text'>「{item.note}」</Text>
          </View>
        ) : null}
      </View>

      {/* 删除按钮（仅本人） */}
      {isSelf && (
        <View className='detail-actions'>
          <Button
            className='detail-delete'
            hoverClass='detail-delete--hover'
            onClick={handleDelete}
          >
            删除这条记录
          </Button>
        </View>
      )}
    </View>
  )
}
