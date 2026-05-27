const storage = require('../../utils/storage')
const { ACTIVITY_TYPES, GROWTH_STAGES, STORAGE_KEYS } = require('../../utils/constant')

Page({
  data: {
    plots: [],
    activityTypes: ACTIVITY_TYPES,
    growthStages: GROWTH_STAGES,
    form: {
      plotId: '',
      plotName: '',
      type: '',
      stage: '',
      cropName: '',
      plantedDate: '',
      notes: '',
      date: ''
    },
    typeIndex: 0,
    plotIndex: 0,
    stageIndex: null,
    submitting: false
  },

  onLoad(options) {
    const plots = storage.get(STORAGE_KEYS.PLOTS, [])
    const today = storage.today()
    const form = {
      plotId: options.plotId || (plots.length > 0 ? plots[0].id : ''),
      plotName: options.plotId ? (plots.find(p => p.id === options.plotId)?.name || '') : (plots.length > 0 ? plots[0].name : ''),
      type: '',
      stage: '',
      cropName: options.cropName || '',
      plantedDate: '',
      notes: '',
      date: today
    }
    const plotIndex = plots.findIndex(p => p.id === form.plotId)
    this.setData({
      plots, form,
      plotIndex: plotIndex > -1 ? plotIndex : 0
    })
  },

  onTypeChange(e) {
    let idx = e.detail.value
    if (idx === undefined || idx === null) idx = e.currentTarget.dataset.idx
    idx = parseInt(idx, 10)
    const type = ACTIVITY_TYPES[idx]?.value || ''
    const form = { ...this.data.form, type }
    this.setData({ typeIndex: isNaN(idx) ? 0 : idx, form })
  },

  onPlotChange(e) {
    const idx = parseInt(e.detail.value, 10)
    const plot = this.data.plots[idx]
    if (plot) {
      const form = { ...this.data.form, plotId: plot.id, plotName: plot.name }
      this.setData({ plotIndex: idx, form })
    }
  },

  onStageChange(e) {
    let idx = e.detail.value
    if (idx === undefined || idx === null) idx = e.currentTarget.dataset.idx
    idx = parseInt(idx, 10)
    const stage = GROWTH_STAGES[idx]?.value || ''
    const form = { ...this.data.form, stage }
    this.setData({ stageIndex: isNaN(idx) ? null : idx, form })
  },

  onCropNameInput(e) {
    this.setData({ form: { ...this.data.form, cropName: e.detail.value } })
  },

  onPlantedDateChange(e) {
    this.setData({ form: { ...this.data.form, plantedDate: e.detail.value } })
  },

  onNotesInput(e) {
    this.setData({ form: { ...this.data.form, notes: e.detail.value } })
  },

  onDateChange(e) {
    this.setData({ form: { ...this.data.form, date: e.detail.value } })
  },

  submitRecord() {
    const { form } = this.data
    if (!form.plotId) { wx.showToast({ title: '请选择地块', icon: 'none' }); return }
    if (!form.type) { wx.showToast({ title: '请选择操作类型', icon: 'none' }); return }

    this.setData({ submitting: true })

    const records = storage.get(STORAGE_KEYS.RECORDS, [])
    const now = storage.now()
    const newRecord = {
      id: storage.generateId(),
      ...form,
      createdAt: form.date + ' ' + now.split(' ')[1]
    }
    records.push(newRecord)
    storage.set(STORAGE_KEYS.RECORDS, records)

    // 如果是播种操作且设置了定植日期，初始化浇水记录
    if (form.type === 'sow' && form.plantedDate && form.cropName) {
      const key = `${form.cropName}_${form.plotId}`
      const wateringLog = storage.get(STORAGE_KEYS.WATERING, {})
      if (!wateringLog[key]) {
        wateringLog[key] = { lastWatered: form.plantedDate, plantedDate: form.plantedDate, stage: form.stage || 'seedling' }
        storage.set(STORAGE_KEYS.WATERING, wateringLog)
      }
    }

    this.setData({ submitting: false })
    wx.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(() => { wx.navigateBack() }, 1000)
  }
})
