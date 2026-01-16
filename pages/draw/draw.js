// pages/draw/draw.js
const app = getApp()
const tarotImage = require('../../utils/tarotImage')

Page({
  data: {
    question: '',
    spread: '',
    deck: [],
    selected: [null, null, null, null, null], // 5张牌
    selectedCount: 0,
    isLogin: false, // 是否已登录
    userInfo: null, // 用户信息
    showLoginModal: false, // 是否显示登录弹窗
    tempAvatarUrl: '', // 临时头像
    tempNickname: '', // 临时昵称
    canConfirm: false, // 是否可以确认授权
    // 恋人十字架牌阵的含义
    cardMeanings: {
      'love-cross': [
        { position: 1, meaning: '目前问卜者的心情和现状' },
        { position: 2, meaning: '对方对问卜者的态度' },
        { position: 3, meaning: '这段感情现状' },
        { position: 4, meaning: '存在阻碍/问题' },
        { position: 5, meaning: '将来的发展' }
      ]
    }
  },

  onLoad() {
    const { questionText, spreadType, tarotDeck } = app.globalData
    const deck = tarotDeck.map((card, index) => {
      // 计算每张卡的旋转角度，形成扇形排列
      // 左侧卡片向左倾斜（负角度），中间垂直（0度），右侧向右倾斜（正角度）
      const totalCards = tarotDeck.length
      const centerIndex = Math.floor(totalCards / 2)
      const offset = index - centerIndex
      // 调整角度范围，形成扇形
      const maxAngle = 50 // 最大旋转角度，增加扇形弧度
      const angleStep = maxAngle / (totalCards / 2)
      const rotate = offset * angleStep
      
      return {
        ...card,
        picked: false,
        rotate
      }
    })
    
    // 根据排阵类型确定需要的牌数
    // 恋人十字架牌阵和二选一牌阵都需要5张牌
    const isFiveCardSpread = spreadType === '恋人十字架牌阵' || spreadType === '二选一牌阵'
    const cardCount = isFiveCardSpread ? 5 : 3
    
    this.setData({
      question: questionText || '未填写问题',
      spread: spreadType || '未选择排阵',
      deck,
      cardCount
    })
    
    // 检查登录状态
    this.checkLoginStatus()
  },

  // 检查登录状态
  async checkLoginStatus() {
    try {
      const db = wx.cloud.database()
      const openid = app.globalData.openid || wx.getStorageSync('openid')
      
      if (!openid) {
        this.setData({ isLogin: false })
        return
      }

      const res = await db.collection('users').where({
        _openid: openid
      }).get()

      if (res.data && res.data.length > 0) {
        const userInfo = res.data[0]
        app.globalData.userInfo = userInfo
        this.setData({
          isLogin: true,
          userInfo: {
            nickname: userInfo.nickname,
            avatarUrl: userInfo.avatarUrl
          }
        })
      } else {
        this.setData({ isLogin: false })
      }
    } catch (err) {
      console.error('检查登录状态失败:', err)
      this.setData({ isLogin: false })
    }
  },

  // 点击用户信息区域
  handleUserClick() {
    const { isLogin } = this.data
    if (isLogin) {
      // 已登录，跳转到个人中心
      wx.switchTab({
        url: '/pages/mine/mine'
      })
    } else {
      // 未登录，显示授权弹窗
      this.setData({ showLoginModal: true })
    }
  },

  // 关闭登录弹窗
  closeLoginModal() {
    this.setData({ 
      showLoginModal: false,
      tempAvatarUrl: '',
      tempNickname: '',
      canConfirm: false
    })
  },

  // 阻止冒泡
  stopPropagation() {},

  // 选择头像
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    this.setData({ tempAvatarUrl: avatarUrl })
    this.checkCanConfirm()
  },

  // 输入昵称
  onNicknameInput(e) {
    const nickname = e.detail.value
    this.setData({ tempNickname: nickname })
    this.checkCanConfirm()
  },

  // 检查是否可以确认
  checkCanConfirm() {
    const { tempAvatarUrl, tempNickname } = this.data
    const canConfirm = tempAvatarUrl && tempNickname.trim().length > 0
    this.setData({ canConfirm })
    
    // 如果头像和昵称都有了，自动确认授权
    if (canConfirm) {
      this.onConfirmAuth()
    }
  },

  // 确认授权
  async onConfirmAuth() {
    const { tempAvatarUrl, tempNickname, canConfirm } = this.data
    
    if (!canConfirm) {
      wx.showToast({
        title: '请完善信息',
        icon: 'none'
      })
      return
    }

    wx.showLoading({ title: '登录中...' })

    try {
      // 上传头像到云存储
      const cloudAvatarUrl = await this.uploadAvatar(tempAvatarUrl)
      
      // 保存用户信息到数据库
      await this.saveUserInfo(cloudAvatarUrl, tempNickname)
      
      wx.hideLoading()
      
      // 关闭弹窗
      this.closeLoginModal()
      
      // 刷新登录状态
      this.checkLoginStatus()
      
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })
      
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
            coinBalance: 0,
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
  },

  onPickCard(e) {
    const { id, index } = e.currentTarget.dataset
    const { deck, selected, selectedCount, cardCount, spread, cardMeanings } = this.data
    if (selectedCount >= cardCount) return

    const card = deck.find(c => c.id === id)
    if (!card || card.picked) return

    const slotIndex = selected.findIndex(i => !i)
    // 随机决定正逆位（50%概率）
    // 使用多重随机源确保真正的随机性
    const random1 = Math.random()
    const random2 = Math.random()
    const random3 = (Date.now() % 1000) / 1000
    const combinedRandom = (random1 + random2 + random3) / 3
    const isUpright = combinedRandom < 0.5
    
    // 生成图片路径
    const imagePath = tarotImage.getImagePath(card.id, isUpright, card.name)
    
    // 获取该位置的含义（如果是恋人十字架牌阵）
    let meaning = ''
    if (spread === '恋人十字架牌阵' && cardMeanings['love-cross']) {
      const meaningObj = cardMeanings['love-cross'].find(m => m.position === slotIndex + 1)
      meaning = meaningObj ? meaningObj.meaning : ''
    }
    
    const cardWithPosition = {
      ...card,
      isUpright: isUpright,
      position: isUpright ? '正位' : '逆位',
      imagePath: imagePath,
      meaning: meaning,
      slotIndex: slotIndex + 1 // 牌位编号（1-5）
    }
    selected[slotIndex] = cardWithPosition
    
    // 调试信息（可在控制台查看）
    console.log(`抽到卡牌: ${card.name}, 位置: ${slotIndex + 1}, 含义: ${meaning}, 正逆位: ${cardWithPosition.position}`)

    // 添加飞行动画
    const cardElement = e.currentTarget
    const slotElement = wx.createSelectorQuery().select(`.slot[data-slot-index="${slotIndex}"]`)
    
    // 更新状态
    const updatedDeck = deck.map((c, idx) => {
      if (c.id === card.id) {
        return { ...c, picked: true }
      }
      return c
    })

    this.setData({
      deck: updatedDeck,
      selected,
      selectedCount: selectedCount + 1
    })

  
    setTimeout(() => {
      this.setData({
        [`deck[${index}].flying`]: false
      })
    }, 100)
  },

  async onPay() {
    const { selectedCount, cardCount, spread, selected, question } = this.data
    // 恋人十字架牌阵和二选一牌阵都需要5张牌
    const isFiveCardSpread = spread === '恋人十字架牌阵' || spread === '二选一牌阵'
    const requiredCount = isFiveCardSpread ? 5 : 3
    if (selectedCount < requiredCount) {
      wx.showToast({ title: `请先抽取 ${requiredCount} 张牌`, icon: 'none' })
      return
    }
    
    // 过滤掉 null 值，只保留实际选中的牌
    const validCards = selected.filter(card => card !== null)
    
    // 确保全局数据已保存
    app.globalData.selectedCards = validCards
    app.globalData.questionText = question || app.globalData.questionText
    app.globalData.spreadType = spread || app.globalData.spreadType
    
    console.log('保存到全局数据:', {
      questionText: app.globalData.questionText,
      spreadType: app.globalData.spreadType,
      selectedCards: app.globalData.selectedCards
    })

    // 检查塔罗币余额（测试阶段：1个塔罗币）
    const REQUIRED_COINS = 1 // 测试阶段：深度解牌需要1塔罗币
    
    wx.showLoading({ title: '检查余额中...' })
    
    try {
      const db = wx.cloud.database()
      const openid = app.globalData.openid || wx.getStorageSync('openid')
      
      if (!openid) {
        wx.hideLoading()
        wx.showModal({
          title: '提示',
          content: '请先登录',
          showCancel: false
        })
        return
      }

      // 查询用户余额
      const res = await db.collection('users').where({
        _openid: openid
      }).get()

      wx.hideLoading()

      if (!res.data || res.data.length === 0) {
        // 用户不存在，提示充值
        wx.showModal({
          title: '余额不足',
          content: `深度解牌需要${REQUIRED_COINS}塔罗币，当前余额为0，是否前往充值？`,
          confirmText: '去充值',
          success: (modalRes) => {
            if (modalRes.confirm) {
              wx.navigateTo({
                url: '/pages/recharge/recharge'
              })
            }
          }
        })
        return
      }

      const userCoinBalance = res.data[0].coinBalance || 0

      if (userCoinBalance < REQUIRED_COINS) {
        // 余额不足，提示充值
        wx.showModal({
          title: '余额不足',
          content: `深度解牌需要${REQUIRED_COINS}塔罗币，当前余额为${userCoinBalance}塔罗币，是否前往充值？`,
          confirmText: '去充值',
          success: (modalRes) => {
            if (modalRes.confirm) {
              wx.navigateTo({
                url: '/pages/recharge/recharge'
              })
            }
          }
        })
        return
      }

      // 余额充足，扣除塔罗币
      wx.showLoading({ title: '处理中...' })

      await db.collection('users').where({
        _openid: openid
      }).update({
        data: {
          coinBalance: db.command.inc(-REQUIRED_COINS) // 测试阶段：扣除1塔罗币
        }
      })

      wx.hideLoading()
      wx.showToast({ title: '支付成功', icon: 'success' })
      
      // 跳转到结果页
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/result/result' })
      }, 500)

    } catch (err) {
      wx.hideLoading()
      console.error('支付失败:', err)
      wx.showToast({
        title: '支付失败，请重试',
        icon: 'none'
      })
    }
  }
})

