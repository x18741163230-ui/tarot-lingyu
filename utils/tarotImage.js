// 塔罗牌图片工具函数
// 根据卡牌名称和正逆位获取图片路径

// 云存储配置
const CLOUD_ENV = 'cloudbase-2gwguknd86781eb0'
const TAROT_IMG_PATH = `cloud://${CLOUD_ENV}.636c-${CLOUD_ENV}-1395010959/tarotImg/`

// 卡牌名称映射表：将 tarotData 中的名称转换为图片文件名
const nameMapping = {
  '愚者': '愚人',
  '皇后': '女皇',
  '女教皇': '女祭司',
  '吊人': '倒吊人',
  '权杖王牌': '权杖一',
  '圣杯王牌': '圣杯一',
  '宝剑王牌': '宝剑一',
  '星币王牌': '星币一',
  '权杖侍从': '权杖侍者',
  '圣杯侍从': '圣杯侍者',
  '宝剑侍从': '宝剑侍者',
  '星币侍从': '星币侍者',
  '权杖皇后': '权杖女王',
  '圣杯皇后': '圣杯女王',
  '宝剑皇后': '宝剑女王',
  '星币皇后': '星币女王'
}

/**
 * 将卡牌名称转换为图片文件名
 * @param {string} cardName - 卡牌名称
 * @returns {string} 图片文件名（不含后缀）
 */
function normalizeCardName(cardName) {
  // 如果存在映射，使用映射后的名称，否则使用原名称
  return nameMapping[cardName] || cardName
}

/**
 * 根据卡牌名称和正逆位获取图片路径
 * @param {string} cardName - 卡牌名称
 * @param {boolean} isUpright - 是否正位
 * @returns {string} 图片路径
 */
function getImagePathByName(cardName, isUpright) {
  const normalizedName = normalizeCardName(cardName)
  const position = isUpright ? '正位' : '逆位'
  return `${TAROT_IMG_PATH}${normalizedName}${position}.png`
}

/**
 * 根据卡牌ID和正逆位获取图片路径
 * @param {number} cardId - 卡牌ID (1-78)
 * @param {boolean} isUpright - 是否正位
 * @param {string} cardName - 卡牌名称（可选，如果提供则优先使用）
 * @returns {string} 图片路径
 */
function getImagePath(cardId, isUpright, cardName = null) {
  // 如果提供了卡牌名称，优先使用名称
  if (cardName) {
    return getImagePathByName(cardName, isUpright)
  }
  
  // 否则返回空路径（新版本必须提供卡牌名称）
  console.warn('getImagePath: 未提供卡牌名称，无法生成图片路径')
  return ''
}

/**
 * 根据卡牌对象获取图片路径
 * @param {object} card - 卡牌对象 { id, name, isUpright }
 * @returns {string} 图片路径
 */
function getCardImagePath(card) {
  if (!card) return ''
  const isUpright = card.isUpright !== undefined ? card.isUpright : true
  // 优先使用卡牌名称来获取图片路径
  if (card.name) {
    return getImagePathByName(card.name, isUpright)
  }
  // 如果没有名称，返回空路径
  console.warn('getCardImagePath: 卡牌对象缺少 name 属性')
  return ''
}

/**
 * 根据图片文件名获取塔罗牌信息（用于反向识别）
 * @param {string} filename - 图片文件名，如 "愚人正位.png"
 * @returns {object} { cardName: string, isUpright: boolean, position: string }
 */
function getCardInfoFromImage(filename) {
  // 匹配格式：{卡牌名称}正位.png 或 {卡牌名称}逆位.png
  const match = filename.match(/^(.+?)(正位|逆位)\.png$/)
  if (!match) {
    return null
  }
  
  const cardName = match[1]
  const position = match[2]
  const isUpright = position === '正位'
  
  return {
    cardName,
    isUpright,
    position
  }
}

module.exports = {
  getCardInfoFromImage,
  getImagePath,
  getImagePathByName,
  getCardImagePath,
  normalizeCardName
}
