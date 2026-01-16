// pages/result/result.js
const app = getApp()
const tarotImage = require('../../utils/tarotImage')

Page({
  data: {
    question: '',
    spread: '',
    cards: [],
    loading: true,
    analysis: '',
    advice: '',
    deckCards: [],
    deckOffset: 0
  },

  onLoad() {
    const { questionText, spreadType, selectedCards, tarotDeck } = app.globalData
    
    console.log('result页面接收到的全局数据:', {
      questionText,
      spreadType,
      selectedCards,
      tarotDeckLength: tarotDeck?.length
    })
    
    // 过滤掉 null 值，只保留实际选中的牌
    const validCards = (selectedCards || []).filter(card => card !== null && card !== undefined)
    
    // 为每张选中的卡牌添加图片路径（如果还没有）
    const cardsWithImages = validCards.map(card => {
      if (!card.imagePath) {
        const isUpright = card.isUpright !== undefined ? card.isUpright : true
        // 使用卡牌名称来获取图片路径
        card.imagePath = tarotImage.getImagePath(card.id, isUpright, card.name)
      }
      return card
    })
    
    // 如果是恋人十字架牌阵，确保每张牌都有含义
    if (spreadType === '恋人十字架牌阵') {
      const meanings = [
        '目前问卜者的心情和现状',
        '对方对问卜者的态度',
        '这段感情现状',
        '存在阻碍/问题',
        '将来的发展'
      ]
      cardsWithImages.forEach((card, index) => {
        if (!card.meaning && meanings[index]) {
          card.meaning = meanings[index]
        }
      })
    }
    
    this.setData({
      question: questionText || '未填写问题',
      spread: spreadType || '未选择排阵',
      cards: cardsWithImages
    })
    this.initDeck(tarotDeck || [])
    this.mockFetch()
  },

  initDeck(deck) {
    // 生成扇形展开的卡牌数据，只显示部分卡牌（15-20张）形成扇形
    const visibleCount = 15
    const startIndex = Math.max(0, Math.floor(deck.length / 2) - Math.floor(visibleCount / 2))
    const visibleCards = deck.slice(startIndex, startIndex + visibleCount)
    
    const deckCards = visibleCards.map((card, index) => {
      // 计算每张卡的旋转角度和偏移量，形成扇形
      const centerIndex = Math.floor(visibleCount / 2)
      const offset = index - centerIndex
      const maxAngle = 50 // 最大旋转角度
      const angleStep = maxAngle / (visibleCount / 2)
      const rotate = offset * angleStep
      const translateX = offset * 12 // 水平偏移，形成扇形
      
      return {
        ...card,
        rotate,
        translateX,
        originalIndex: startIndex + index
      }
    })
    this.setData({ deckCards, deckOffset: startIndex })
  },

  scrollDeckLeft() {
    const { deckOffset } = this.data
    const { tarotDeck } = app.globalData
    const newOffset = Math.max(0, deckOffset - 5)
    this.updateDeckPosition(newOffset, tarotDeck || [])
  },

  scrollDeckRight() {
    const { deckOffset } = this.data
    const { tarotDeck } = app.globalData
    const deck = tarotDeck || []
    const visibleCount = 15
    const newOffset = Math.min(deck.length - visibleCount, deckOffset + 5)
    this.updateDeckPosition(newOffset, deck)
  },

  updateDeckPosition(offset, deck) {
    const visibleCount = 15
    const visibleCards = deck.slice(offset, offset + visibleCount)
    
    const deckCards = visibleCards.map((card, index) => {
      const centerIndex = Math.floor(visibleCount / 2)
      const offsetFromCenter = index - centerIndex
      const maxAngle = 50
      const angleStep = maxAngle / (visibleCount / 2)
      const rotate = offsetFromCenter * angleStep
      const translateX = offsetFromCenter * 12
      
      return {
        ...card,
        rotate,
        translateX
      }
    })
    this.setData({ deckCards, deckOffset: offset })
  },

  mockFetch() {
    // 预留：改为调用云函数访问 DeepSeek API
    setTimeout(() => {
      const analysis = '你正处于能量转换期，请相信直觉并保持节奏，平衡理性与感性会带来突破。'
      const advice = '列出本周 3 个小目标，逐一完成；多与信任的人交流，获得反馈。'
      this.setData({
        loading: false,
        analysis,
        advice
      })
      // 保存历史记录
      this.saveHistory(analysis, advice)
    }, 900)
  },

  // 保存历史记录
  saveHistory(analysis, advice) {
    const { questionText, spreadType, selectedCards } = app.globalData
    
    // 过滤掉 null 值
    const validCards = (selectedCards || []).filter(card => card !== null && card !== undefined)
    
    if (!questionText || !validCards || validCards.length === 0) return

    const historyRecord = {
      id: Date.now(),
      question: questionText,
      spread: spreadType,
      cards: validCards.map(card => ({
        id: card.id,
        name: card.name,
        position: card.position || (card.isUpright ? '正位' : '逆位'),
        imagePath: card.imagePath,
        meaning: card.meaning || '' // 保存每张牌的含义
      })),
      analysis,
      advice,
      date: new Date().toLocaleString('zh-CN')
    }

    // 添加到全局数据
    app.globalData.historyRecords.unshift(historyRecord)
    // 只保留最近50条记录
    if (app.globalData.historyRecords.length > 50) {
      app.globalData.historyRecords = app.globalData.historyRecords.slice(0, 50)
    }
    // 保存到本地存储
    app.saveHistory()
  },

  // 自定义返回处理（如果需要）
  onBack() {
    // 使用 wx.navigateBack 保留页面栈和缓存
    wx.navigateBack({
      delta: 1
    })
  }
})

