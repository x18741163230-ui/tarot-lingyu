// pages/mine/mine.js
Page({
  onLoad() {
    // 页面加载
  },

  onShow() {
    // 更新自定义 tabBar 选中状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 2
      })
    }
  },

  // 充值中心
  onRecharge() {
    wx.navigateTo({
      url: '/pages/recharge/recharge'
    })
  },

  // 提问历程
  onQuestionHistory() {
    wx.navigateTo({
      url: '/pages/history/history'
    })
  },

  // 邀请好友
  onInviteFriend() {
    wx.navigateTo({
      url: '/pages/invite/invite'
    })
  },

  // 邀请记录
  onInviteRecord() {
    wx.navigateTo({
      url: '/pages/invite-record/invite-record'
    })
  }
})
