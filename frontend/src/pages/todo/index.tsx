import { useEffect, useMemo, useState } from 'react'
import { View, Text, Input, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useAuth } from '../../hooks/useAuth'
import {
  getMyTodos,
  addTodo,
  toggleTodo,
  deleteTodo,
  clearCompletedTodos,
  getTodoStats,
} from '../../services/storage'
import TabBar from '../../components/TabBar'
import type { Todo } from '../../types'
import './index.css'

type FilterType = 'all' | 'pending' | 'completed'

export default function TodoPage() {
  const user = useAuth()
  const [todos, setTodos] = useState<Todo[]>([])
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState<FilterType>('all')
  const [refreshKey, setRefreshKey] = useState(0)

  useDidShow(() => {
    setRefreshKey((k) => k + 1)
  })

  useEffect(() => {
    if (!user) return
    setTodos(getMyTodos(user.id))
  }, [user, refreshKey])

  const stats = useMemo(() => {
    if (!user) return { total: 0, completed: 0, pending: 0, todayCompleted: 0 }
    return getTodoStats(user.id)
  }, [user, todos])

  const filteredTodos = useMemo(() => {
    if (filter === 'pending') return todos.filter((t) => !t.completed)
    if (filter === 'completed') return todos.filter((t) => t.completed)
    return todos
  }, [todos, filter])

  if (!user) {
    return (
      <View className='todo-page'>
        <View className='placeholder' />
      </View>
    )
  }

  function handleAdd() {
    const text = input.trim()
    if (!text) {
      Taro.showToast({ title: '请输入待办内容', icon: 'none' })
      return
    }
    const added = addTodo(user.id, text)
    if (added) {
      setInput('')
      setTodos(getMyTodos(user.id))
      Taro.showToast({ title: '已添加', icon: 'success', duration: 800 })
    }
  }

  function handleToggle(id: string) {
    toggleTodo(id)
    setTodos(getMyTodos(user.id))
  }

  function handleDelete(id: string) {
    Taro.showModal({
      title: '确认删除',
      content: '删除后无法恢复，是否继续？',
      confirmColor: '#ff6b35',
      success: (res) => {
        if (res.confirm) {
          deleteTodo(id)
          setTodos(getMyTodos(user.id))
          Taro.showToast({ title: '已删除', icon: 'success', duration: 800 })
        }
      },
    })
  }

  function handleClearCompleted() {
    if (stats.completed === 0) return
    Taro.showModal({
      title: '清空已完成',
      content: `确定清空 ${stats.completed} 条已完成的待办？`,
      confirmColor: '#ff6b35',
      success: (res) => {
        if (res.confirm) {
          clearCompletedTodos(user.id)
          setTodos(getMyTodos(user.id))
          Taro.showToast({ title: '已清空', icon: 'success', duration: 800 })
        }
      },
    })
  }

  function formatTime(ts: number): string {
    if (!ts) return ''
    const d = new Date(ts)
    const now = new Date()
    const isToday =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    if (isToday) {
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    }
    return `${d.getMonth() + 1}/${d.getDate()}`
  }

  return (
    <ScrollView
      scrollY
      className='todo-scroll safe-bottom'
      enhanced
      showScrollbar={false}
    >
      <View className='todo-page'>
        {/* 顶部标题与统计 */}
        <View className='todo-header'>
          <View className='todo-header__text'>
            <Text className='todo-header__greeting'>你好，</Text>
            <Text className='todo-header__name'>{user.username}</Text>
          </View>
          <View className='todo-header__stats'>
            <Text className='todo-header__stat'>
              今日完成 <Text className='todo-header__num'>{stats.todayCompleted}</Text>
            </Text>
            <Text className='todo-header__divider'>·</Text>
            <Text className='todo-header__stat'>
              剩余 <Text className='todo-header__num'>{stats.pending}</Text>
            </Text>
          </View>
        </View>

        {/* 输入框 */}
        <View className='todo-input-card'>
          <Input
            className='todo-input'
            placeholder='添加新的待办...'
            placeholderClass='todo-input__placeholder'
            value={input}
            maxlength={100}
            confirmType='done'
            onInput={(e) => setInput(e.detail.value)}
            onConfirm={handleAdd}
          />
          <View
            className='todo-input__add'
            hoverClass='todo-input__add--hover'
            onClick={handleAdd}
          >
            <Text className='todo-input__add-icon'>+</Text>
          </View>
        </View>

        {/* 过滤器 */}
        <View className='todo-filter'>
          {(['all', 'pending', 'completed'] as FilterType[]).map((f) => (
            <View
              key={f}
              className={`todo-filter__item ${filter === f ? 'todo-filter__item--active' : ''}`}
              hoverClass='todo-filter__item--hover'
              onClick={() => setFilter(f)}
            >
              <Text>
                {f === 'all' ? `全部 ${stats.total}` : f === 'pending' ? `待办 ${stats.pending}` : `已完成 ${stats.completed}`}
              </Text>
            </View>
          ))}
          {stats.completed > 0 && (
            <View
              className='todo-filter__clear'
              hoverClass='todo-filter__clear--hover'
              onClick={handleClearCompleted}
            >
              <Text>清空已完成</Text>
            </View>
          )}
        </View>

        {/* 待办列表 */}
        {filteredTodos.length === 0 ? (
          <View className='todo-empty'>
            <Text className='todo-empty__emoji'>
              {filter === 'completed' ? '🎉' : filter === 'pending' ? '✨' : '📝'}
            </Text>
            <Text className='todo-empty__text'>
              {filter === 'completed'
                ? '还没有已完成的待办'
                : filter === 'pending'
                ? '所有待办都已完成，太棒啦！'
                : '还没有待办，快来添加第一条吧'}
            </Text>
          </View>
        ) : (
          <View className='todo-list'>
            {filteredTodos.map((todo) => (
              <View
                key={todo.id}
                className={`todo-item ${todo.completed ? 'todo-item--done' : ''}`}
              >
                <View
                  className={`todo-item__check ${todo.completed ? 'todo-item__check--done' : ''}`}
                  hoverClass='todo-item__check--hover'
                  onClick={() => handleToggle(todo.id)}
                >
                  {todo.completed && <Text className='todo-item__tick'>✓</Text>}
                </View>
                <View className='todo-item__body' onClick={() => handleToggle(todo.id)}>
                  <Text className='todo-item__title'>{todo.title}</Text>
                  <Text className='todo-item__time'>
                    {todo.completed ? `完成于 ${formatTime(todo.completedAt)}` : formatTime(todo.createdAt)}
                  </Text>
                </View>
                <View
                  className='todo-item__delete'
                  hoverClass='todo-item__delete--hover'
                  onClick={() => handleDelete(todo.id)}
                >
                  <Text className='todo-item__delete-icon'>×</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <TabBar current='/pages/todo/index' />
    </ScrollView>
  )
}
