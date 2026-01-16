// 云函数 - 支付回调
const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  try {
    const { orderNo, resultCode, openid } = event
    
    if (resultCode === 'SUCCESS') {
      // 查询订单
      const orderRes = await db.collection('orders').where({
        orderNo
      }).get()
      
      if (orderRes.data.length === 0) {
        return { success: false, message: '订单不存在' }
      }
      
      const order = orderRes.data[0]
      
      // 更新订单状态
      await db.collection('orders').where({
        orderNo
      }).update({
        data: {
          status: 'paid',
          payTime: db.serverDate(),
          updateTime: db.serverDate()
        }
      })
      
      // 如果是充值订单，增加用户塔罗币余额
      if (order.type === 'recharge') {
        const userRes = await db.collection('users').where({
          _openid: openid
        }).get()
        
        if (userRes.data.length > 0) {
          // 用户存在，增加余额
          await db.collection('users').where({
            _openid: openid
          }).update({
            data: {
              coinBalance: _.inc(order.coins),
              updateTime: db.serverDate()
            }
          })
        } else {
          // 用户不存在，创建用户记录
          await db.collection('users').add({
            data: {
              _openid: openid,
              coinBalance: order.coins,
              createTime: db.serverDate(),
              updateTime: db.serverDate()
            }
          })
        }
      }
      
      return { success: true, message: '支付成功' }
    } else {
      // 支付失败，更新订单状态
      await db.collection('orders').where({
        orderNo
      }).update({
        data: {
          status: 'cancelled',
          updateTime: db.serverDate()
        }
      })
      
      return { success: false, message: '支付失败' }
    }
    
  } catch (err) {
    console.error('支付回调处理失败:', err)
    return {
      success: false,
      message: err.message || '支付回调处理失败'
    }
  }
}

