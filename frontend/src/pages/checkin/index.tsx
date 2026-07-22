import { useMemo, useState } from 'react'
import { View, Text, Input, Button, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useAuth } from '../../hooks/useAuth'
import { addCheckIn } from '../../services/storage'
import { SPORT_LIST, getSportMeta } from '../../services/sports'
import TabBar from '../../components/TabBar'
import type { SportType } from '../../types'
import './index.css'

export default function CheckinPage() {
  const user = useAuth()
  const [sportType, setSportType] = useState<SportType>('running')
  const [duration, setDuration] = useState('')
  const [distance, setDistance] = useState('')
  const [calories, setCalories] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const meta = getSportMeta(sportType)

  // 自动估算卡路里：duration(min) * kcalPerHour / 60
  const estimatedCalories = useMemo(() => {
    const d = parseFloat(duration)
    if (!d || d <= 0) return 0
    return Math.round((d * meta.kcalPerHour) / 60)
  }, [duration, meta])

  function handleSportSelect(type: SportType) {
    setSportType(type)
    // 切换为非距离类运动时清空距离
    if (!getSportMeta(type).isDistance) {
      setDistance('')
    }
  }

  function handleCaloriesInput(v: string) {
    // 用户手动输入时不再跟随估算
    setCalories(v)
  }

  function handleSubmit() {
    if (!user) return
    const d = parseFloat(duration)
    if (!d || d <= 0) {
      Taro.showToast({ title: '请输入运动时长', icon: 'none' })
      return
    }
    if (d > 600) {
      Taro.showToast({ title: '单次时长不能超过 600 分钟', icon: 'none' })
      return
    }

    const dist = meta.isDistance ? parseFloat(distance) || 0 : 0
    // 卡路里优先使用用户输入，否则用估算值
    const cal = parseFloat(calories) || estimatedCalories

    setSubmitting(true)
    try {
      addCheckIn({
        userId: user.id,
        sportType,
        duration: d,
        distance: dist,
        calories: cal,
        note,
      })
      Taro.showToast({ title: '打卡成功 🎉', icon: 'success', duration: 1500 })
      // 重置表单
      setDuration('')
      setDistance('')
      setCalories('')
      setNote('')
      setTimeout(() => {
        Taro.redirectTo({ url: '/pages/index/index' })
      }, 800)
    } finally {
      setSubmitting(false)
    }
  }

  if (!user) {
    return <View className='checkin-page'><View className='placeholder' /></View>
  }

  return (
    <ScrollView scrollY className='checkin-scroll'>
      <View className='checkin-page'>
        {/* 标题 */}
        <View className='checkin-header'>
          <Text className='checkin-title'>今日打卡</Text>
          <Text className='checkin-subtitle'>动一动，就是进步</Text>
        </View>

        {/* 运动类型选择 ——  rounded-pill chips */}
        <View className='section'>
          <Text className='section__label'>选择运动</Text>
          <View className='sport-grid'>
            {SPORT_LIST.map((s) => {
              const active = s.type === sportType
              return (
                <View
                  key={s.type}
                  className={`sport-chip ${active ? 'sport-chip--active' : ''}`}
                  style={{ '--chip-color': s.color } as any}
                  hoverClass='sport-chip--hover'
                  onClick={() => handleSportSelect(s.type)}
                >
                  <Text className='sport-chip__emoji'>{s.emoji}</Text>
                  <Text className='sport-chip__name'>{s.name}</Text>
                </View>
              )
            })}
          </View>
        </View>

        {/* 时长 */}
        <View className='section'>
          <Text className='section__label'>时长（分钟）</Text>
          <Input
            className='field'
            type='digit'
            placeholder='例如 30'
            value={duration}
            onInput={(e) => setDuration(e.detail.value)}
          />
        </View>

        {/* 距离（仅距离类运动） */}
        {meta.isDistance && (
          <View className='section'>
            <Text className='section__label'>距离（公里）</Text>
            <Input
              className='field'
              type='digit'
              placeholder='选填，例如 5.2'
              value={distance}
              onInput={(e) => setDistance(e.detail.value)}
            />
          </View>
        )}

        {/* 卡路里 */}
        <View className='section'>
          <Text className='section__label'>
            消耗卡路里（千卡）
            {estimatedCalories > 0 && !calories && (
              <Text className='section__hint'>  估算约 {estimatedCalories}</Text>
            )}
          </Text>
          <Input
            className='field'
            type='digit'
            placeholder={estimatedCalories > 0 ? String(estimatedCalories) : '选填'}
            value={calories}
            onInput={(e) => handleCaloriesInput(e.detail.value)}
          />
        </View>

        {/* 备注 */}
        <View className='section'>
          <Text className='section__label'>备注</Text>
          <Input
            className='field'
            placeholder='今天感觉怎么样？'
            value={note}
            maxlength={60}
            onInput={(e) => setNote(e.detail.value)}
          />
        </View>

        {/* 提交 */}
        <View className='checkin-footer'>
          <Button
            className='submit-btn'
            hoverClass='submit-btn--hover'
            loading={submitting}
            disabled={submitting}
            onClick={handleSubmit}
          >
            完成打卡
          </Button>
        </View>
      </View>
      <TabBar current='/pages/checkin/index' />
    </ScrollView>
  )
}
