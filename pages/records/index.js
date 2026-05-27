const storage = require('../../utils/storage')
const { ACTIVITY_TYPES, ACTIVITY_TYPE_MAP, GROWTH_STAGE_MAP, WATERING_CYCLES, VEGETABLE_CATEGORY_MAP, STORAGE_KEYS } = require('../../utils/constant')

Page({
  data: {
    records: [],
    filteredRecords: [],
    plots: [],
    filterType: '',
    filterPlot: '',
    showFilter: false,
    stats: { total: 0, byType: {} },
    // picker
    activityOptions: [],
    plotOptions: [],
    filterTypeIndex: 0, filterPlotIndex: 0,
    filterTypeLabel: '全部', filterPlotLabel: '全部',
    activityTypes: ACTIVITY_TYPES,
    // 浇水数据
    wateringItems: []
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const records = storage.get(STORAGE_KEYS.RECORDS, [])
    const plots = storage.get(STORAGE_KEYS.PLOTS, [])
    const wateringLog = storage.get(STORAGE_KEYS.WATERING, {})
    const vegetables = storage.get(STORAGE_KEYS.VEGETABLES, [])
    const vegMap = {}
    vegetables.forEach(v => { vegMap[v.name] = v })

    const byType = {}
    records.forEach(r => { byType[r.type] = (byType[r.type] || 0) + 1 })

    // 构造浇水数据：按 (cropName_plotId) 去重
    const cropSet = new Set()
    const wateringItems = []
    records.forEach(r => {
      if (!r.cropName) return
      const key = `${r.cropName}_${r.plotId}`
      if (cropSet.has(key)) return
      cropSet.add(key)

      const log = wateringLog[key] || {}
      const lastWatered = log.lastWatered || r.createdAt?.split(' ')[0] || ''
      const plantedDate = log.plantedDate || r.createdAt?.split(' ')[0] || ''
      const daysSincePlanted = plantedDate ? storage.daysBetween(plantedDate) : 0
      const daysSinceWatered = lastWatered ? storage.daysBetween(lastWatered) : 99

      // 根据蔬菜品类确定浇水周期
      const veg = vegMap[r.cropName]
      const category = veg?.category || 'leafy'
      const cycle = WATERING_CYCLES[category] || 2
      const progress = Math.min(daysSinceWatered / cycle, 1)
      const progressWidth = Math.min(progress * 100, 100)
      let progressClass = 'green'
      if (progress >= 1) progressClass = 'red'
      else if (progress >= 0.7) progressClass = 'orange'

      wateringItems.push({
        key,
        cropName: r.cropName,
        plotName: r.plotName,
        plotId: r.plotId,
        stage: log.stage || r.stage || '',
        stageInfo: log.stage ? GROWTH_STAGE_MAP[log.stage] : (r.stage ? GROWTH_STAGE_MAP[r.stage] : null),
        daysSincePlanted,
        lastWatered,
        daysSinceWatered,
        cycle,
        progress,
        progressWidth,
        progressClass,
        needsWater: daysSinceWatered >= cycle,
        wateredToday: daysSinceWatered === 0
      })
    })

    const enriched = records.slice().reverse().map(r => {
      const stageInfo = r.stage ? GROWTH_STAGE_MAP[r.stage] : null
      return {
        ...r,
        typeInfo: ACTIVITY_TYPE_MAP[r.type] || { label: r.type, icon: '📝' },
        stageInfo,
        stageLabel: stageInfo ? stageInfo.label : '',
        stageIcon: stageInfo ? stageInfo.icon : ''
      }
    })

    const activityOptions = [{ value: '', label: '全部' }].concat(
      ACTIVITY_TYPES.map(t => ({ value: t.value, label: t.icon + ' ' + t.label }))
    )
    const plotOptions = [{ id: '', name: '全部' }].concat(plots)

    this.setData({
      records: enriched,
      filteredRecords: enriched,
      plots, activityOptions, plotOptions,
      wateringItems,
      stats: { total: records.length, byType },
      filterType: '', filterPlot: '',
      filterTypeIndex: 0, filterPlotIndex: 0,
      filterTypeLabel: '全部', filterPlotLabel: '全部'
    })
  },

  // ===== 浇水操作 =====
  markWatered(e) {
    const { key } = e.currentTarget.dataset
    const wateringLog = storage.get(STORAGE_KEYS.WATERING, {})
    if (!wateringLog[key]) wateringLog[key] = {}
    wateringLog[key].lastWatered = storage.today()
    storage.set(STORAGE_KEYS.WATERING, wateringLog)

    // 同时添加一条浇水记录
    const records = storage.get(STORAGE_KEYS.RECORDS, [])
    const parts = key.split('_')
    // 找对应的 plot
    const plots = storage.get(STORAGE_KEYS.PLOTS, [])
    let plotId = '', plotName = ''
    // 从 wateringItems 中找到信息
    const item = this.data.wateringItems.find(w => w.key === key)
    if (item) { plotId = item.plotId; plotName = item.plotName }

    const newRecord = {
      id: storage.generateId(),
      plotId: plotId || '',
      plotName: plotName || '',
      type: 'water',
      cropName: key.includes('_') ? key.substring(0, key.lastIndexOf('_')) : key,
      notes: '💧 已浇水',
      date: '',
      createdAt: storage.now()
    }
    records.push(newRecord)
    storage.set(STORAGE_KEYS.RECORDS, records)

    this.loadData()
    wx.showToast({ title: '✅ 已标记浇水', icon: 'success', duration: 1200 })
  },

  // ===== 筛选 =====
  applyFilter() {
    let list = [...this.data.records]
    if (this.data.filterType) list = list.filter(r => r.type === this.data.filterType)
    if (this.data.filterPlot) list = list.filter(r => r.plotId === this.data.filterPlot)
    this.setData({ filteredRecords: list, showFilter: false })
  },
  resetFilter() {
    this.setData({
      filterType: '', filterPlot: '',
      filterTypeIndex: 0, filterPlotIndex: 0,
      filterTypeLabel: '全部', filterPlotLabel: '全部',
      filteredRecords: [...this.data.records], showFilter: false
    })
  },
  toggleFilter() { this.setData({ showFilter: !this.data.showFilter }) },
  onFilterTypeChange(e) {
    const idx = parseInt(e.detail.value, 10)
    const option = this.data.activityOptions[idx]
    if (option) this.setData({ filterType: option.value, filterTypeIndex: idx, filterTypeLabel: option.label })
  },
  onFilterPlotChange(e) {
    const idx = parseInt(e.detail.value, 10)
    const option = this.data.plotOptions[idx]
    if (option) this.setData({ filterPlot: option.id, filterPlotIndex: idx, filterPlotLabel: option.name })
  },

  addRecord() { wx.navigateTo({ url: '/pages/records/add' }) },

  deleteRecord(e) {
    const { id } = e.currentTarget.dataset
    wx.showModal({
      title: '确认删除', content: '确定删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          const records = storage.get(STORAGE_KEYS.RECORDS, [])
          storage.set(STORAGE_KEYS.RECORDS, records.filter(r => r.id !== id))
          this.loadData()
          wx.showToast({ title: '已删除', icon: 'success' })
        }
      }
    })
  }
})
