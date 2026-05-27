const storage = require('../../utils/storage')
const { ACTIVITY_TYPE_MAP, STORAGE_KEYS, WEATHER_ALERTS } = require('../../utils/constant')

Page({
  data: {
    stats: { totalRecords: 0, totalCrops: 0, totalHarvests: 0, totalHarvestKg: 0 },
    plots: [],
    todayTasks: [],
    recentRecords: [],
    weather: { temp: '--', text: '--', icon: '🌤️' },
    alerts: [],
    todayHarvests: [],
    hasAlerts: false,
    hasTodayHarvests: false,
    hasRecentRecords: false,
    hasPlots: false
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const plots = storage.get(STORAGE_KEYS.PLOTS, [])
    const records = storage.get(STORAGE_KEYS.RECORDS, [])
    const tasks = storage.get(STORAGE_KEYS.TASKS, [])
    const harvest = storage.get(STORAGE_KEYS.HARVEST, [])
    const weatherHistory = storage.get(STORAGE_KEYS.WEATHER, [])

    const totalCrops = plots.reduce((sum, p) => sum + (p.crops ? p.crops.length : 0), 0)
    const totalHarvests = harvest.length
    const totalHarvestKg = harvest.reduce((s, h) => s + (parseFloat(h.weight) || 0), 0)

    const today = storage.today()
    const todayTasks = tasks.filter(t => !t.completed && t.dueDate === today)
    const todayHarvests = harvest.filter(h => h.date === today)
    const hasTodayHarvests = todayHarvests.length > 0

    const recentRecords = records.slice(-10).reverse().map(r => ({
      ...r,
      typeInfo: ACTIVITY_TYPE_MAP[r.type] || { label: r.type, icon: '📝' }
    }))

    const weather = storage.getMockWeather()
    const alerts = this.computeAlerts(weather, weatherHistory)

    weatherHistory.push({ ...weather, date: today })
    if (weatherHistory.length > 7) weatherHistory.shift()
    storage.set(STORAGE_KEYS.WEATHER, weatherHistory)

    this.setData({
      stats: {
        totalRecords: records.length,
        totalCrops,
        totalHarvests,
        totalHarvestKg: Math.round(totalHarvestKg * 10) / 10
      },
      plots,
      todayTasks,
      recentRecords,
      weather,
      alerts,
      todayHarvests,
      hasAlerts: alerts.length > 0,
      hasTodayHarvests,
      hasRecentRecords: recentRecords.length > 0,
      hasPlots: plots.length > 0
    })
  },

  computeAlerts(weather, history) {
    const alerts = []
    const recentDays = history.slice(-3)

    if (weather.highTemp >= WEATHER_ALERTS.heatThreshold) {
      let consecutive = 1
      for (let i = recentDays.length - 1; i >= 0; i--) {
        if (recentDays[i].highTemp >= WEATHER_ALERTS.heatThreshold) consecutive++
        else break
      }
      if (consecutive >= WEATHER_ALERTS.heatAlertDays || weather.highTemp >= 35) {
        alerts.push({ type: 'danger', icon: '🔥', text: WEATHER_ALERTS.heatAlertText })
      }
    }

    if (weather.windLevel >= WEATHER_ALERTS.windAlertLevel) {
      alerts.push({ type: 'warning', icon: '💨', text: WEATHER_ALERTS.windAlertText })
    }

    if (weather.rainy && weather.windLevel >= 5) {
      alerts.push({ type: 'info', icon: '🌧️', text: WEATHER_ALERTS.rainAlertText })
    }

    if (weather.highTemp >= 30 && !weather.rainy) {
      alerts.push({ type: 'info', icon: '💧', text: '高温 ' + weather.temp + '，记得给作物补充水分！' })
    }

    return alerts
  },

  goToPlot(e) {
    wx.navigateTo({ url: '/pages/plots/detail?id=' + e.currentTarget.dataset.id })
  },

  goToAddRecord() {
    wx.navigateTo({ url: '/pages/records/add' })
  },

  goToAddHarvest() {
    wx.navigateTo({ url: '/pages/harvest/add?type=harvest' })
  },

  goToRecords() { wx.switchTab({ url: '/pages/records/index' }) },
  goToPlots() { wx.switchTab({ url: '/pages/plots/index' }) },
  goToHarvest() { wx.switchTab({ url: '/pages/harvest/index' }) },

  completeTask(e) {
    const { index } = e.currentTarget.dataset
    const tasks = storage.get(STORAGE_KEYS.TASKS, [])
    const task = this.data.todayTasks[index]
    const idx = tasks.findIndex(t => t.id === task.id)
    if (idx > -1) {
      tasks[idx].completed = true
      tasks[idx].completedAt = storage.now()
      storage.set(STORAGE_KEYS.TASKS, tasks)
      this.loadData()
    }
  }
})
