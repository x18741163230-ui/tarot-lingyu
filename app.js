// app.js
const tarotData = require('./utils/tarotData')

App({
  globalData: {
    questionText: '',
    spreadType: '',
    selectedCards: [],
    tarotDeck: tarotData,
    historyRecords: [], // 历史提问记录
    inviteRecords: [], // 邀请记录
    userInfo: null, // 用户信息
    openid: '' // 用户openid
  },
  
  onLaunch() {
    try {
      // 初始化云开发
      if (!wx.cloud) {
        console.error('请使用 2.2.3 或以上的基础库以使用云能力')
        return
      }
      
      // 云开发初始化 - 环境ID确认
      wx.cloud.init({
        env: 'cloudbase-2gwguknd86781eb0', // 云开发环境ID
        traceUser: true
      })
      
      console.log('云开发初始化成功，环境ID: cloudbase-2gwguknd86781eb0')
      
    } catch (err) {
      console.error('云开发初始化失败:', err)
    }
    
    // 从本地存储加载历史记录
    this.loadLocalData()
    
    // 获取用户openid
    this.getOpenId()
  },
  
  // 加载本地数据
  loadLocalData() {
    try {
      const historyStr = wx.getStorageSync('tarot_history')
      if (historyStr) {
        this.globalData.historyRecords = JSON.parse(historyStr)
      }
    } catch (e) {
      console.error('加载历史记录失败:', e)
      this.globalData.historyRecords = []
    }
    
    try {
      const inviteStr = wx.getStorageSync('tarot_invite_records')
      if (inviteStr) {
        this.globalData.inviteRecords = JSON.parse(inviteStr)
      }
    } catch (e) {
      console.error('加载邀请记录失败:', e)
      this.globalData.inviteRecords = []
    }
    
    try {
      const openid = wx.getStorageSync('openid')
      if (openid) {
        this.globalData.openid = openid
        console.log('从缓存加载openid:', openid)
      }
    } catch (e) {
      console.error('加载openid失败:', e)
    }
  },
  
  // 获取用户openid
  async getOpenId() {
    try {
      // 先检查本地是否有缓存的 openid
      const cachedOpenid = wx.getStorageSync('openid')
      if (cachedOpenid && cachedOpenid !== '') {
        this.globalData.openid = cachedOpenid
        console.log('使用缓存的openid:', cachedOpenid)
        return
      }

      // 调用云函数获取 openid
      console.log('开始调用login云函数获取openid...')
      
      const res = await wx.cloud.callFunction({
        name: 'login',
        data: {}
      })
      
      console.log('login云函数返回:', res)
      
      if (res && res.result && res.result.openid) {
        this.globalData.openid = res.result.openid
        wx.setStorageSync('openid', res.result.openid)
        console.log('获取openid成功:', res.result.openid)
      } else {
        throw new Error('云函数返回数据格式错误')
      }
      
    } catch (err) {
      console.error('获取openid失败:', err)
      
      // 如果云函数未部署或调用失败，使用临时方案
      console.warn('云函数login调用失败，使用临时openid')
      
      // 生成临时openid
      const tempId = 'temp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
      this.globalData.openid = tempId
      
      try {
        wx.setStorageSync('openid', tempId)
        console.log('使用临时openid:', tempId)
      } catch (storageErr) {
        console.error('保存临时openid失败:', storageErr)
      }
    }
  },
  
  // 保存历史记录到本地存储
  saveHistory() {
    try {
      const historyStr = JSON.stringify(this.globalData.historyRecords)
      wx.setStorageSync('tarot_history', historyStr)
      console.log('历史记录保存成功')
    } catch (e) {
      console.error('保存历史记录失败:', e)
    }
  },
  
  // 保存邀请记录到本地存储
  saveInviteRecords() {
    try {
      const inviteStr = JSON.stringify(this.globalData.inviteRecords)
      wx.setStorageSync('tarot_invite_records', inviteStr)
      console.log('邀请记录保存成功')
    } catch (e) {
      console.error('保存邀请记录失败:', e)
    }
  }
})
