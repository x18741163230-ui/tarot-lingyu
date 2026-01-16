// 云函数 - 创建支付订单
const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  
  try {
    const { type, coins, price } = event
    
    // 生成订单号
    const orderNo = `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // 创建订单记录
    await db.collection('orders').add({
      data: {
        orderNo,
        openid,
        type, // 'recharge' 充值 或 'tarot' 塔罗解析
        coins,
        price: price * 100, // 转换为分
        status: 'pending', // pending, paid, cancelled
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      }
    })
    
    // 调用微信支付统一下单API
    const paymentResult = await cloud.cloudPay.unifiedOrder({
      body: type === 'recharge' ? `充值${coins}塔罗币` : '塔罗深度解析',
      outTradeNo: orderNo,
      totalFee: price * 100, // 单位：分
      envId: cloud.DYNAMIC_CURRENT_ENV,
      functionName: 'paymentCallback', // 支付回调云函数
      subMchId: '你的子商户号', // 需要替换为实际的子商户号
      nonceStr: Math.random().toString(36).substr(2, 15),
      tradeType: 'JSAPI',
      openid
    })
    
    return {
      success: true,
      orderNo,
      payment: paymentResult.payment
    }
    
  } catch (err) {
    console.error('创建订单失败:', err)
    return {
      success: false,
      message: err.message || '创建订单失败'
    }
  }
}

