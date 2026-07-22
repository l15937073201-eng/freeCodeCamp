# 运动打卡签到小程序

## 用户原始需求

开发一个运动打卡签到的小程序，包含以下核心功能：

1. **用户注册/登录功能**
2. **运动类型选择**（跑步、健身、游泳、骑行、瑜伽、徒步、篮球、羽毛球等）
3. **打卡记录功能**（日期、时长、距离、消耗卡路里等）
4. **打卡历史查看**
5. **数据统计展示**（本周/本月打卡次数、总时长等）
6. **简单的数据持久化**（使用 Taro 本地存储）

## 技术要求

- 使用 Taro 4 + React + TypeScript 开发微信小程序
- H5 预览在 5173 端口
- 数据通过 `Taro.setStorageSync` / `Taro.getStorageSync` 持久化
- 所有界面文本、注释使用中文

## 页面结构

- **登录/注册页**（非 tabBar）
- **动态页**（tabBar 首页）：显示最近打卡动态
- **打卡页**（tabBar）：选择运动类型，输入时长/距离/卡路里
- **我的页**（tabBar）：个人统计 + 历史记录

## 数据模型

- `User`: { id, username, password, avatar, createdAt }
- `CheckIn`: { id, userId, sportType, date, duration, distance, calories, note, createdAt }

## 数据键值

- `sportapp_users`: 用户列表
- `sportapp_current_user`: 当前登录用户 id
- `sportapp_checkins`: 打卡记录列表
