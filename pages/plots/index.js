const storage = require('../../utils/storage')
const { STORAGE_KEYS } = require('../../utils/constant')

Page({
  data: {
    plots: [],
    showAddCrop: false,
    currentPlotId: '',
    cropName: ''
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const plots = storage.get(STORAGE_KEYS.PLOTS, [])
    const records = storage.get(STORAGE_KEYS.RECORDS, [])
    const enriched = plots.map(p => ({
      ...p,
      recordCount: records.filter(r => r.plotId === p.id).length
    }))
    this.setData({ plots: enriched })
  },

  goToDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/plots/detail?id=${id}` })
  },

  showAddCropDialog(e) {
    const { id } = e.currentTarget.dataset
    this.setData({
      showAddCrop: true,
      currentPlotId: id,
      cropName: ''
    })
  },

  onCropNameInput(e) {
    this.setData({ cropName: e.detail.value })
  },

  confirmAddCrop() {
    const { currentPlotId, cropName } = this.data
    if (!cropName.trim()) {
      wx.showToast({ title: '请输入作物名称', icon: 'none' })
      return
    }
    const plots = storage.get(STORAGE_KEYS.PLOTS, [])
    const idx = plots.findIndex(p => p.id === currentPlotId)
    if (idx > -1) {
      const crops = plots[idx].crops || []
      if (crops.includes(cropName.trim())) {
        wx.showToast({ title: '该作物已存在', icon: 'none' })
        return
      }
      crops.push(cropName.trim())
      plots[idx].crops = crops
      storage.set(STORAGE_KEYS.PLOTS, plots)
      this.setData({ showAddCrop: false, cropName: '' })
      this.loadData()
      wx.showToast({ title: '添加成功', icon: 'success' })
    }
  },

  cancelAddCrop() {
    this.setData({ showAddCrop: false, cropName: '' })
  },

  removeCrop(e) {
    const { plotId, crop } = e.currentTarget.dataset
    wx.showModal({
      title: '确认移除',
      content: `确定移除 "${crop}" 吗？`,
      success: (res) => {
        if (res.confirm) {
          const plots = storage.get(STORAGE_KEYS.PLOTS, [])
          const idx = plots.findIndex(p => p.id === plotId)
          if (idx > -1) {
            plots[idx].crops = (plots[idx].crops || []).filter(c => c !== crop)
            storage.set(STORAGE_KEYS.PLOTS, plots)
            this.loadData()
          }
        }
      }
    })
  }
})
