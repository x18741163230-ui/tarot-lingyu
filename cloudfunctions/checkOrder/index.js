// 云函数 - 检查订单状态
const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  
  try {
    const { orderNo } = event
    
    // 查询订单
    const res = await db.collection('orders').where({
      orderNo,
      openid
    }).get()
    
    if (res.data.length === 0) {
      return {
        success: false,
        message: '订单不存在'
      }
    }
    
    const order = res.data[0]
    
    return {
      success: true,
      order: {
        orderNo: order.orderNo,
        status: order.status,
        coins: order.coins,
        price: order.price / 100,
        createTime: order.createTime,
        payTime: order.payTime
      }
    }
    
  } catch (err) {
    console.error('查询订单失败:', err)
    return {
      success: false,
      message: err.message || '查询订单失败'
    }
  }
}

