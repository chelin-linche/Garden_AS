const storage = require('../../utils/storage')
const { STORAGE_KEYS, COST_CATEGORIES } = require('../../utils/constant')

Page({
  data: {
    type: 'harvest', // harvest | cost
    plots: [],
    costCategories: COST_CATEGORIES,
    form: {
      cropName: '',
      weight: '',
      unit: '斤',
      plotId: '',
      plotName: '',
      date: '',
      notes: '',
      // cost fields
      category: '',
      amount: '',
      description: ''
    },
    plotIndex: 0,
    categoryIndex: null,
    submitting: false
  },

  onLoad(options) {
    const type = options.type || 'harvest'
    const plots = storage.get(STORAGE_KEYS.PLOTS, [])
    const today = storage.today()
    const form = {
      cropName: '',
      weight: '',
      unit: '斤',
      plotId: plots.length > 0 ? plots[0].id : '',
      plotName: plots.length > 0 ? plots[0].name : '',
      date: today,
      notes: '',
      category: '',
      amount: '',
      description: ''
    }
    this.setData({ type, plots, form })
  },

  onCropNameInput(e) { this.setData({ form: { ...this.data.form, cropName: e.detail.value } }) },
  onWeightInput(e) { this.setData({ form: { ...this.data.form, weight: e.detail.value } }) },

  onUnitChange(e) {
    const units = ['斤', '克', '个', '把']
    this.setData({ form: { ...this.data.form, unit: units[e.detail.value] || '斤' } })
  },

  onPlotChange(e) {
    const idx = parseInt(e.detail.value, 10)
    const plot = this.data.plots[idx]
    if (plot) {
      this.setData({ plotIndex: idx, form: { ...this.data.form, plotId: plot.id, plotName: plot.name } })
    }
  },

  onDateChange(e) { this.setData({ form: { ...this.data.form, date: e.detail.value } }) },
  onNotesInput(e) { this.setData({ form: { ...this.data.form, notes: e.detail.value } }) },

  // 成本字段
  onCategoryChange(e) {
    let idx = e.detail.value
    if (idx === undefined || idx === null) idx = e.currentTarget.dataset.idx
    idx = parseInt(idx, 10)
    const cat = this.data.costCategories[idx]
    if (cat) {
      this.setData({ categoryIndex: idx, form: { ...this.data.form, category: cat.value } })
    }
  },
  onAmountInput(e) { this.setData({ form: { ...this.data.form, amount: e.detail.value } }) },
  onDescriptionInput(e) { this.setData({ form: { ...this.data.form, description: e.detail.value } }) },

  submitForm() {
    const { type, form } = this.data
    this.setData({ submitting: true })

    if (type === 'harvest') {
      if (!form.cropName.trim()) { wx.showToast({ title: '请输入作物名称', icon: 'none' }); this.setData({ submitting: false }); return }
      if (!form.weight || parseFloat(form.weight) <= 0) { wx.showToast({ title: '请输入有效重量', icon: 'none' }); this.setData({ submitting: false }); return }

      const harvests = storage.get(STORAGE_KEYS.HARVEST, [])
      harvests.push({
        id: storage.generateId(),
        cropName: form.cropName.trim(),
        weight: form.weight,
        unit: form.unit,
        plotId: form.plotId,
        plotName: form.plotName,
        date: form.date,
        notes: form.notes,
        createdAt: storage.now()
      })
      storage.set(STORAGE_KEYS.HARVEST, harvests)

      // 自动添加收获记录
      const records = storage.get(STORAGE_KEYS.RECORDS, [])
      records.push({
        id: storage.generateId(),
        type: 'harvest',
        plotId: form.plotId,
        plotName: form.plotName,
        cropName: form.cropName.trim(),
        notes: `采收 ${form.weight}${form.unit}${form.notes ? ' · ' + form.notes : ''}`,
        createdAt: form.date + ' 12:00'
      })
      storage.set(STORAGE_KEYS.RECORDS, records)

    } else {
      if (!form.amount || parseFloat(form.amount) <= 0) { wx.showToast({ title: '请输入有效金额', icon: 'none' }); this.setData({ submitting: false }); return }
      if (!form.category) { wx.showToast({ title: '请选择支出类别', icon: 'none' }); this.setData({ submitting: false }); return }
      if (!form.description.trim()) { wx.showToast({ title: '请填写支出说明', icon: 'none' }); this.setData({ submitting: false }); return }

      const cat = COST_CATEGORIES.find(c => c.value === form.category)
      const costs = storage.get(STORAGE_KEYS.COSTS, [])
      costs.push({
        id: storage.generateId(),
        category: form.category,
        categoryLabel: cat?.label || '',
        categoryIcon: cat?.icon || '💰',
        amount: form.amount,
        description: form.description.trim(),
        date: form.date,
        createdAt: storage.now()
      })
      storage.set(STORAGE_KEYS.COSTS, costs)
    }

    this.setData({ submitting: false })
    wx.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(() => { wx.navigateBack() }, 1000)
  }
})
