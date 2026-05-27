const PREFIX = 'GARDEN_'

function set(key, data) {
  wx.setStorageSync(PREFIX + key, data)
}

function get(key, defaultValue = null) {
  try {
    const value = wx.getStorageSync(PREFIX + key)
    return value !== undefined ? value : defaultValue
  } catch {
    return defaultValue
  }
}

function remove(key) {
  wx.removeStorageSync(PREFIX + key)
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const pad = n => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function formatDateTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const pad = n => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function now() {
  const d = new Date()
  const pad = n => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function today() {
  const d = new Date()
  const pad = n => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function formatRelative(dateStr) {
  if (!dateStr) return ''
  const now = new Date()
  const d = new Date(dateStr)
  const diffMs = now - d
  const diffMin = Math.floor(diffMs / 60000)
  const diffHour = Math.floor(diffMs / 3600000)
  const diffDay = Math.floor(diffMs / 86400000)

  if (diffMin < 1) return '刚刚'
  if (diffMin < 60) return `${diffMin}分钟前`
  if (diffHour < 24) return `${diffHour}小时前`
  if (diffDay < 7) return `${diffDay}天前`
  return formatDate(dateStr)
}

/** 计算两个日期之间的天数差 */
function daysBetween(dateStr1, dateStr2) {
  const d1 = new Date(dateStr1)
  const d2 = dateStr2 ? new Date(dateStr2) : new Date()
  return Math.floor((d2 - d1) / 86400000)
}

/** 获取今天的模拟天气数据 */
function getMockWeather() {
  const month = new Date().getMonth() + 1
  // 夏季模拟高温，冬季温和
  const baseTemp = month >= 6 && month <= 9 ? 33 : (month >= 3 && month <= 5 ? 25 : 18)
  const variation = Math.floor(Math.random() * 7) - 3
  const temp = baseTemp + variation
  const conditions = temp >= 32
    ? { text: '晴', icon: '☀️', rainy: false }
    : temp >= 25
      ? { text: '多云', icon: '⛅', rainy: Math.random() > 0.7 }
      : { text: '阴', icon: '☁️', rainy: Math.random() > 0.5 }
  const windLevel = Math.floor(Math.random() * 5) + 2

  return {
    temp: `${temp}°C`,
    text: conditions.text,
    icon: conditions.icon,
    rainy: conditions.rainy,
    windLevel,
    highTemp: temp,
    lowTemp: temp - (6 + Math.floor(Math.random() * 4)),
    humidity: 60 + Math.floor(Math.random() * 30)
  }
}

module.exports = {
  set, get, remove, generateId,
  formatDate, formatDateTime, formatRelative,
  daysBetween, getMockWeather,
  now, today
}
