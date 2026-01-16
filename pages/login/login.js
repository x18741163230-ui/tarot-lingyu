// pages/login/login.js
const app = getApp()

Page({
  data: {
    avatarUrl: '',
    nickname: '',
    canLogin: false
  },

  onLoad(options) {
    // 检查是否已登录
    this.checkLoginStatus()
  },

  // 检查登录状态
  async checkLoginStatus() {
    try {
      const db = wx.cloud.database()
      const openid = app.globalData.openid || wx.getStorageSync('openid')
      
      if (!openid) return

      const res = await db.collection('users').where({
        _openid: openid
      }).get()

      if (res.data && res.data.length > 0) {
        const userInfo = res.data[0]
        app.globalData.userInfo = userInfo
        
        // 已登录，返回上一页
        wx.showToast({
          title: '已登录',
          icon: 'success'
        })
        
        setTimeout(() => {
          wx.navigateBack()
        }, 500)
      }
    } catch (err) {
      console.error('检查登录状态失败:', err)
    }
  },

  // 选择头像
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    this.setData({ avatarUrl })
    this.checkCanLogin()
  },

  // 输入昵称
  onNicknameInput(e) {
    const nickname = e.detail.value
    this.setData({ nickname })
    this.checkCanLogin()
  },

  // 检查是否可以登录
  checkCanLogin() {
    const { avatarUrl, nickname } = this.data
    const canLogin = avatarUrl && nickname.trim().length > 0
    this.setData({ canLogin })
    
    // 如果头像和昵称都有了，自动登录
    if (canLogin) {
      this.handleLogin()
    }
  },

  // 处理登录
  async handleLogin() {
    const { avatarUrl, nickname, canLogin } = this.data
    
    if (!canLogin) {
      wx.showToast({
        title: '请完善信息',
        icon: 'none'
      })
      return
    }

    wx.showLoading({ title: '登录中...' })

    try {
      // 上传头像到云存储
      const cloudAvatarUrl = await this.uploadAvatar(avatarUrl)
      
      // 保存用户信息到数据库
      await this.saveUserInfo(cloudAvatarUrl, nickname)
      
      wx.hideLoading()
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })
      
      setTimeout(() => {
        wx.navigateBack()
      }, 500)
      
    } catch (err) {
      wx.hideLoading()
      console.error('登录失败:', err)
      wx.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      })
    }
  },

  // 上传头像到云存储
  async uploadAvatar(tempFilePath) {
    try {
      const cloudPath = `avatars/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`
      const res = await wx.cloud.uploadFile({
        cloudPath,
        filePath: tempFilePath
      })
      return res.fileID
    } catch (err) {
      console.error('上传头像失败:', err)
      throw err
    }
  },

  // 保存用户信息到数据库
  async saveUserInfo(avatarUrl, nickname) {
    try {
      const db = wx.cloud.database()
      const openid = app.globalData.openid || wx.getStorageSync('openid')
      
      if (!openid) {
        throw new Error('未获取到openid')
      }

      // 检查用户是否已存在
      const res = await db.collection('users').where({
        _openid: openid
      }).get()

      const userInfo = {
        nickname,
        avatarUrl,
        coinBalance: 0,
        updateTime: db.serverDate()
      }

      if (res.data && res.data.length > 0) {
        // 用户已存在，更新信息
        await db.collection('users').where({
          _openid: openid
        }).update({
          data: userInfo
        })
      } else {
        // 新用户，创建记录
        await db.collection('users').add({
          data: {
            ...userInfo,
            _openid: openid,
            createTime: db.serverDate()
          }
        })
      }

      // 保存到全局数据
      app.globalData.userInfo = {
        ...userInfo,
        openid
      }
      
    } catch (err) {
      console.error('保存用户信息失败:', err)
      throw err
    }
  }
})

