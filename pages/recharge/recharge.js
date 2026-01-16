// pages/recharge/recharge.js
const app = getApp()

Page({
  data: {
    coinBalance: 0, // 当前塔罗币余额
    activeId: null, // 当前选中的充值选项ID
    rechargeList: [
      {
        id: 1,
        coins: 1,
        price: 0.01,
        bonus: 0,
        recommended: false,
        tag: '测试'
      },
      {
        id: 2,
        coins: 100,
        price: 9.9,
        bonus: 0,
        recommended: false,
        tag: ''
      },
      {
        id: 3,
        coins: 200,
        price: 19.9,
        bonus: 30,
        recommended: true,
        tag: '推荐'
      },
      {
        id: 4,
        coins: 300,
        price: 29.9,
        bonus: 50,
        recommended: false,
        tag: ''
      }
    ]
  },

  onLoad(options) {
    console.log('充值页面加载')
    // 加载用户塔罗币余额
    this.loadCoinBalance()
  },

  onShow() {
    console.log('充值页面显示')
    // 每次显示页面时刷新余额
    this.loadCoinBalance()
  },

  // 加载塔罗币余额
  async loadCoinBalance() {
    try {
      console.log('开始加载塔罗币余额...')
      
      // 检查云开发是否初始化
      if (!wx.cloud) {
        console.error('云开发未初始化')
        this.setData({ coinBalance: 0 })
        return
      }
      
      const db = wx.cloud.database()
      const openid = app.globalData.openid || wx.getStorageSync('openid')
      
      if (!openid || openid === '') {
        console.warn('未获取到 openid，余额显示为0')
        this.setData({ coinBalance: 0 })
        return
      }

      console.log('查询用户余额，openid:', openid)

      // 查询用户余额
      const res = await db.collection('users').where({
        _openid: openid
      }).get()

      console.log('数据库查询结果:', res)

      if (res && res.data && res.data.length > 0) {
        const coinBalance = res.data[0].coinBalance || 0
        console.log('用户余额:', coinBalance)
        this.setData({ coinBalance })
      } else {
        console.log('用户记录不存在，余额为0')
        this.setData({ coinBalance: 0 })
      }
      
    } catch (err) {
      console.error('加载余额失败:', err)
      console.error('错误详情:', {
        message: err.message,
        errCode: err.errCode,
        errMsg: err.errMsg
      })
      
      // 设置默认值，避免页面显示异常
      this.setData({ coinBalance: 0 })
      
      // 友好的错误提示
      wx.showToast({
        title: '加载余额失败',
        icon: 'none',
        duration: 2000
      })
    }
  },

  // 选择充值选项
  onSelectRecharge(e) {
    try {
      const { id } = e.currentTarget.dataset
      console.log('选择充值选项:', id)
      this.setData({ activeId: id })
    } catch (err) {
      console.error('选择充值选项失败:', err)
    }
  },

  // 处理支付
  async handlePay() {
    const { activeId, rechargeList } = this.data
    
    try {
      console.log('开始处理支付，activeId:', activeId)
      
      if (!activeId) {
        wx.showToast({
          title: '请选择充值金额',
          icon: 'none'
        })
        return
      }

      const selectedItem = rechargeList.find(item => item.id === activeId)
      if (!selectedItem) {
        console.error('未找到选中的充值选项')
        return
      }

      console.log('选中的充值选项:', selectedItem)

      // 检查openid
      const openid = app.globalData.openid || wx.getStorageSync('openid')
      if (!openid || openid === '') {
        wx.showModal({
          title: '提示',
          content: '请先登录',
          showCancel: false
        })
        return
      }

      wx.showLoading({ title: '正在处理...' })

      // 根据云函数日志，调用createOrder云函数
      // 云函数接收参数：amount, coins, description
      console.log('调用createOrder云函数...')
      
      const totalCoins = selectedItem.coins + selectedItem.bonus
      const res = await wx.cloud.callFunction({
        name: 'createOrder',
        data: {
          amount: selectedItem.price,  // 金额（元）
          coins: totalCoins,            // 塔罗币数量（包含赠送）
          description: `充值${totalCoins}塔罗币`  // 描述
        }
      })

      console.log('createOrder云函数返回:', res)

      wx.hideLoading()

      // 检查返回结果
      if (!res || !res.result) {
        throw new Error('云函数返回数据为空')
      }

      // 根据日志，返回格式为：{ success: true, orderId: "...", payment: {...} }
      if (res.result.success) {
        const paymentData = res.result.payment

        if (!paymentData) {
          throw new Error('支付参数为空')
        }

        console.log('准备调起微信支付...')
        console.log('支付参数:', paymentData)

        // 调起微信支付
        try {
          await wx.requestPayment({
            timeStamp: paymentData.timeStamp,
            nonceStr: paymentData.nonceStr,
            package: paymentData.package,
            signType: paymentData.signType,
            paySign: paymentData.paySign
          })

          // 支付成功
          console.log('支付成功')
          wx.showToast({
            title: '充值成功',
            icon: 'success'
          })

          // 刷新余额
          setTimeout(() => {
            this.loadCoinBalance()
            this.setData({ activeId: null })
          }, 1500)

        } catch (payErr) {
          console.error('微信支付失败:', payErr)
          
          if (payErr.errMsg && payErr.errMsg.includes('cancel')) {
            wx.showToast({
              title: '已取消支付',
              icon: 'none'
            })
          } else {
            wx.showToast({
              title: '支付失败: ' + (payErr.errMsg || '未知错误'),
              icon: 'none',
              duration: 3000
            })
          }
        }

      } else {
        // 创建订单失败
        const errorMsg = res.result.message || res.result.errmsg || '创建订单失败'
        console.error('创建订单失败:', errorMsg)
        
        wx.showToast({
          title: errorMsg,
          icon: 'none',
          duration: 3000
        })
      }

    } catch (err) {
      wx.hideLoading()
      
      console.error('支付流程失败:', err)
      console.error('错误详情:', {
        message: err.message,
        errCode: err.errCode,
        errMsg: err.errMsg,
        stack: err.stack
      })
      
      // 友好的错误提示
      let errorMsg = '支付失败，请重试'
      
      if (err.errMsg) {
        if (err.errMsg.includes('cloud.callFunction:fail')) {
          errorMsg = '云函数调用失败，请检查网络'
        } else if (err.errMsg.includes('FunctionName')) {
          errorMsg = '云函数未部署，请联系管理员'
        }
      }
      
      wx.showToast({
        title: errorMsg,
        icon: 'none',
        duration: 3000
      })
    }
  }
})
