import { useState } from 'react'
import { View, Text, Input, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { login, register } from '../../services/storage'
import './index.css'

type Mode = 'login' | 'register'

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  function switchMode() {
    setMode(mode === 'login' ? 'register' : 'login')
    setPassword('')
  }

  async function handleSubmit() {
    if (loading) return
    setLoading(true)
    try {
      const result = mode === 'login'
        ? login(username, password)
        : register(username, password)

      if (!result.ok) {
        Taro.showToast({ title: result.message, icon: 'none', duration: 1800 })
        return
      }

      Taro.showToast({
        title: mode === 'login' ? '登录成功' : '注册成功',
        icon: 'success',
        duration: 1200,
      })

      setTimeout(() => {
        Taro.redirectTo({ url: '/pages/index/index' })
      }, 600)
    } finally {
      setLoading(false)
    }
  }

  const isLogin = mode === 'login'

  return (
    <View className='login'>
      {/* 顶部装饰 */}
      <View className='login__hero'>
        <Text className='login__emoji'>🏃‍♂️</Text>
        <Text className='login__brand'>运动打卡</Text>
        <Text className='login__slogan'>每一天，都值得被记录</Text>
      </View>

      {/* 模式切换 */}
      <View className='login__mode'>
        <Text className={`login__mode-item ${isLogin ? 'login__mode-item--active' : ''}`}>
          登录
        </Text>
        <Text className='login__mode-divider'>/</Text>
        <Text className={`login__mode-item ${!isLogin ? 'login__mode-item--active' : ''}`}>
          注册
        </Text>
      </View>

      {/* 表单 */}
      <View className='login__form'>
        <View className='login__field'>
          <Text className='login__label'>用户名</Text>
          <Input
            className='login__input'
            placeholder={isLogin ? '请输入用户名' : '给自己起个名字'}
            value={username}
            maxlength={12}
            onInput={(e) => setUsername(e.detail.value)}
          />
        </View>

        <View className='login__field'>
          <Text className='login__label'>密码</Text>
          <Input
            className='login__input'
            placeholder='至少 4 位'
            password
            value={password}
            onInput={(e) => setPassword(e.detail.value)}
          />
        </View>

        <Button
          className='login__submit'
          hoverClass='login__submit--hover'
          loading={loading}
          disabled={loading}
          onClick={handleSubmit}
        >
          {isLogin ? '登 录' : '注 册'}
        </Button>

        <View className='login__switch' hoverClass='login__switch--hover' onClick={switchMode}>
          <Text className='login__switch-text'>
            {isLogin ? '没有账号？去注册' : '已有账号？去登录'}
          </Text>
        </View>
      </View>
    </View>
  )
}
