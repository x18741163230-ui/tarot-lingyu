// pages/invite-record/invite-record.js
const app = getApp()

Page({
  data: {
    recordList: [],
    totalInvites: 0,
    successInvites: 0,
    shareCount: 0
  },

  onLoad() {
    this.loadRecords()
  },

  onShow() {
    // 每次显示时重新加载
    this.loadRecords()
  },

  loadRecords() {
    const recordList = app.globalData.inviteRecords || []
    
    // 计算统计信息
    const totalInvites = recordList.length
    const successInvites = recordList.filter(r => r.status === 'success').length
    const shareCount = recordList.filter(r => r.type === 'share').length
    
    // 为记录添加状态（如果没有）
    const recordsWithStatus = recordList.map(record => {
      if (!record.status) {
        // 默认状态为 pending，实际应该根据业务逻辑判断
        record.status = 'pending'
      }
      return record
    })

    this.setData({
      recordList: recordsWithStatus,
      totalInvites,
      successInvites,
      shareCount
    })
  }
})






