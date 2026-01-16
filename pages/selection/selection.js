// pages/selection/selection.js
const app = getApp()

Page({
  data: {
    question: '',
    spreads: [
      { 
        id: 'love-cross', 
        name: '恋人十字架牌阵', 
        desc: '高阶牌阵，爱情十字牌阵。分析目前心情、对方态度、感情现状、存在阻碍和将来发展，全面评估感情走向。',
        icon: 'grid'
      },
      { 
        id: 'three-card', 
        name: '三牌阵', 
        desc: '万能牌阵，适合解答简单的问题，比如事务核心、是非判断或事件结果。',
        icon: 'three'
      },
      { 
        id: 'choice', 
        name: '二选一牌阵', 
        desc: '进阶牌阵，适合两难的选择，给出指引',
        icon: 'choice'
      }
    ]
  },

  onInput(e) {
    this.setData({ question: e.detail.value })
  },

  onShow() {
    // 更新自定义 tabBar 选中状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1
      })
    }
  },

  onPick(e) {
    const { id } = e.currentTarget.dataset
    const spread = this.data.spreads.find(s => s.id === id)
    if (!this.data.question.trim()) {
      wx.showToast({ title: '先填问题更精准哦', icon: 'none' })
      return
    }
    app.globalData.questionText = this.data.question.trim()
    app.globalData.spreadType = spread?.name || ''
    wx.navigateTo({
      url: '/pages/draw/draw'
    })
  }
})

