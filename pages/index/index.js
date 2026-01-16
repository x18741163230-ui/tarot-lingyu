// index.js
const app = getApp()
const { getFortuneByImageName, getAllCardNames } = require('../../utils/fortuneData.js')

// 云存储配置
const CLOUD_ENV = 'cloudbase-2gwguknd86781eb0'
const CARD_BACK_IMAGE = `cloud://${CLOUD_ENV}.636c-${CLOUD_ENV}-1395010959/tarotBackground/background3.jpg`
const TAROT_FOLDER = `cloud://${CLOUD_ENV}.636c-${CLOUD_ENV}-1395010959/tarotImg/`
const WECHAT_QRCODE = `cloud://${CLOUD_ENV}.636c-${CLOUD_ENV}-1395010959/tarotBackground/wxcode.png`

Page({
  data: {
    flipped: false,
    currentCard: {},
    analysis: '',
    today: '',
    cardBackImage: CARD_BACK_IMAGE,
    showCrystalBall: false,
    wechatQRCode: WECHAT_QRCODE,
    tarotImages: [] // 存储所有塔罗牌图片列表
  },

  onLoad(options) {
    this.setData({ today: this.getToday() })
    
    // 加载云存储中的塔罗牌图片列表
    this.loadTarotImages()
    
    // 处理邀请链接进入
    if (options.invite === 'true') {
      setTimeout(() => {
        wx.showToast({
          title: '欢迎通过邀请进入',
          icon: 'success',
          duration: 2000
        })
      }, 500)
    }
  },

  // 加载云存储中的塔罗牌图片列表
  async loadTarotImages() {
    try {
      console.log('开始加载塔罗牌图片列表...')
      
      // 获取所有卡牌名称
      const allCardNames = getAllCardNames()
      console.log('卡牌总数:', allCardNames.length)
      
      // 构建图片路径列表（使用 .png 格式）
      const images = allCardNames.map(name => ({
        name: name,
        path: `${TAROT_FOLDER}${name}.png`
      }))
      
      this.setData({ tarotImages: images })
      console.log('塔罗牌图片列表加载完成，示例路径:', images[0].path)
      
    } catch (err) {
      console.error('加载塔罗牌图片列表失败:', err)
      // 即使失败也不影响其他功能
    }
  },

  onShow() {
    // 更新自定义 tabBar 选中状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      })
    }
  },

  // 翻牌
  onFlip() {
    if (this.data.flipped) return
    
    const { tarotImages } = this.data
    
    if (!tarotImages || tarotImages.length === 0) {
      wx.showToast({
        title: '卡牌加载中，请稍候',
        icon: 'none'
      })
      return
    }
    
    // 随机抽取一张卡牌
    const randomIndex = Math.floor(Math.random() * tarotImages.length)
    const selectedCard = tarotImages[randomIndex]
    
    console.log('抽到的卡牌:', selectedCard.name)
    console.log('图片路径:', selectedCard.path)
    
    // 根据卡牌名称获取运势解析
    const analysis = getFortuneByImageName(selectedCard.name)
    
    this.setData({
      currentCard: {
        name: selectedCard.name,
        imagePath: selectedCard.path
      },
      analysis: analysis,
      flipped: true
    })
    
    console.log('运势解析:', analysis)
  },

  getToday() {
    const d = new Date()
    const year = d.getFullYear()
    const month = `${d.getMonth() + 1}`.padStart(2, '0')
    const day = `${d.getDate()}`.padStart(2, '0')
    const weekday = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
    return `星期${weekday}  ${year}-${month}-${day}`
  },

  // 立即邀请
  onInvite() {
    wx.navigateTo({
      url: '/pages/invite/invite'
    })
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '探索塔罗的神秘世界',
      path: '/pages/index/index?invite=true',
      imageUrl: '' // 可以设置分享图片
    }
  },

  // 显示真人塔罗师弹窗
  showCrystalBall() {
    // 先下载云存储图片到本地临时路径
    wx.cloud.downloadFile({
      fileID: WECHAT_QRCODE,
      success: res => {
        console.log('下载二维码成功:', res.tempFilePath)
        this.setData({ 
          showCrystalBall: true,
          wechatQRCode: res.tempFilePath // 使用临时路径
        })
      },
      fail: err => {
        console.error('下载二维码失败:', err)
        // 失败时仍然显示弹窗，使用原路径
        this.setData({ 
          showCrystalBall: true,
          wechatQRCode: WECHAT_QRCODE
        })
      }
    })
  },

  // 隐藏弹窗
  hideCrystalBall() {
    this.setData({ showCrystalBall: false })
  },

  // 阻止冒泡
  stopPropagation() {}
})
