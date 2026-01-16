// pages/history/history.js
const app = getApp()

Page({
  data: {
    historyList: []
  },

  onLoad() {
    this.loadHistory()
  },

  onShow() {
    // 每次显示时重新加载，以防有新记录
    this.loadHistory()
  },

  loadHistory() {
    const historyList = app.globalData.historyRecords || []
    this.setData({
      historyList
    })
  },

  onViewDetail(e) {
    const { index } = e.currentTarget.dataset
    const record = this.data.historyList[index]
    if (!record) return

    // 将记录数据传递到详情页面（可以复用 result 页面或创建新页面）
    // 这里先显示完整信息
    wx.showModal({
      title: '完整解析',
      content: `问题：${record.question}\n\n排阵：${record.spread}\n\n深度解析：${record.analysis}\n\n行动建议：${record.advice}`,
      showCancel: false,
      confirmText: '知道了',
      confirmColor: '#E2D1B0'
    })
  }
})






