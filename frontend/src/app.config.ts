export default defineAppConfig({
  pages: [
    'pages/index/index',       // 动态（首页）
    'pages/checkin/index',     // 打卡
    'pages/todo/index',        // 待办清单
    'pages/mine/index',        // 我的
    'pages/login/index',       // 登录/注册
    'pages/history/index',     // 历史记录
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: '运动打卡',
    navigationBarTextStyle: 'black',
    backgroundColor: '#faf7f2',
  },
})
