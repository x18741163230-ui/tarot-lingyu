// pages/invite/invite.js
const app = getApp()

Page({
  data: {
    showQRCode: false,
    generating: false,
    qrcodePath: ''
  },

  onLoad() {
    // 可以在这里自动生成二维码
    // this.onGenerateQRCode()
  },

  onGenerateQRCode() {
    this.setData({ generating: true })
    wx.showLoading({ title: '生成中...' })
    
    // 生成带参小程序码
    // 实际开发中需要使用云函数调用微信 API: wx.cloud.callFunction({ name: 'getQRCode', data: { scene: 'invite_' + userId } })
    // 或者使用后端服务调用 wxacode.getUnlimited API
    // 这里使用模拟数据，实际应该替换为真实的图片 URL
    setTimeout(() => {
      // 模拟生成小程序码
      // 实际代码示例：
      // wx.cloud.callFunction({
      //   name: 'getQRCode',
      //   data: { scene: 'invite_' + (wx.getStorageSync('userId') || 'default') }
      // }).then(res => {
      //   this.setData({
      //     showQRCode: true,
      //     qrcodePath: res.result.url, // 云函数返回的图片 URL
      //     generating: false
      //   })
      //   wx.hideLoading()
      //   this.recordInviteAction('generate')
      // }).catch(err => {
      //   wx.hideLoading()
      //   wx.showToast({ title: '生成失败', icon: 'none' })
      // })
      
      // 模拟数据（实际应替换为真实 URL）
      this.setData({
        showQRCode: true,
        qrcodePath: '', // 这里应该是从云函数或后端获取的图片 URL
        generating: false
      })
      wx.hideLoading()
      wx.showToast({
        title: '生成成功',
        icon: 'success'
      })
      
      // 记录邀请操作
      this.recordInviteAction('generate')
    }, 1500)
  },

  onShare() {
    // 分享功能
    return {
      title: '探索塔罗的神秘世界',
      path: '/pages/index/index?invite=true',
      imageUrl: '' // 可以设置分享图片
    }
  },

  onShareAppMessage() {
    // 分享给好友的回调
    this.recordInviteAction('share')
    return this.onShare()
  },

  recordInviteAction(type) {
    // 记录邀请操作
    const record = {
      id: Date.now(),
      type: type, // 'generate' 或 'share'
      date: new Date().toLocaleString('zh-CN')
    }
    
    app.globalData.inviteRecords.unshift(record)
    // 只保留最近100条记录
    if (app.globalData.inviteRecords.length > 100) {
      app.globalData.inviteRecords = app.globalData.inviteRecords.slice(0, 100)
    }
    app.saveInviteRecords()
  }
})

