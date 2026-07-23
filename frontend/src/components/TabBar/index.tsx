import { View, Text } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'
import './index.css'

interface TabItem {
  path: string
  label: string
  emoji: string
}

const TABS: TabItem[] = [
  { path: '/pages/index/index',     label: '动态', emoji: '🔥' },
  { path: '/pages/checkin/index',   label: '打卡', emoji: '✅' },
  { path: '/pages/todo/index',      label: '待办', emoji: '📝' },
  { path: '/pages/mine/index',      label: '我的', emoji: '👤' },
]

interface Props {
  current: string // 当前页面的 path，如 '/pages/index/index'
}

export default function TabBar({ current }: Props) {
  const [activePath, setActivePath] = useState(current)

  useDidShow(() => {
    // 每次页面显示时同步当前路径
    const pages = Taro.getCurrentPages()
    if (pages.length > 0) {
      const route = '/' + (pages[pages.length - 1] as any).route
      setActivePath(route)
    }
  })

  function handleTap(path: string) {
    if (path === activePath) return
    // tabBar 页面之间用 switchTab（这里用 redirectTo 替代，因为没用原生 tabBar）
    Taro.redirectTo({ url: path })
  }

  return (
    <View className='tabbar safe-bottom'>
      {TABS.map((tab) => {
        const isActive = tab.path === activePath
        return (
          <View
            key={tab.path}
            className={`tabbar__item ${isActive ? 'tabbar__item--active' : ''}`}
            hoverClass='tabbar__item--hover'
            onClick={() => handleTap(tab.path)}
          >
            <Text className='tabbar__emoji'>{tab.emoji}</Text>
            <Text className='tabbar__label'>{tab.label}</Text>
          </View>
        )
      })}
    </View>
  )
}
