const storage = require('../../utils/storage')
const { ACTIVITY_TYPE_MAP, STORAGE_KEYS, SAMPLE_VEGETABLES, createDefaultGrid, GROWTH_STAGE_MAP } = require('../../utils/constant')

Page({
  data: {
    plot: null,
    grid: [],
    records: [],
    vegetables: [],
    showAssignCrop: false,
    assignCellId: '',
    assignCellLabel: '',
    showEditName: false,
    editName: '',
    growthStats: {}
  },

  onLoad(options) {
    this.setData({ plotId: options.id })
    this.loadData()
  },

  onShow() {
    if (this.data.plotId) this.loadData()
  },

  loadData() {
    const { plotId } = this.data
    const plots = storage.get(STORAGE_KEYS.PLOTS, [])
    const allRecords = storage.get(STORAGE_KEYS.RECORDS, [])
    const allVeg = storage.get(STORAGE_KEYS.VEGETABLES, SAMPLE_VEGETABLES)
    const gridData = storage.get(STORAGE_KEYS.GRID, {})

    const plot = plots.find(p => p.id === plotId)
    let grid = gridData[plotId]
    if (!grid || grid.length === 0) {
      grid = createDefaultGrid()
      gridData[plotId] = grid
      storage.set(STORAGE_KEYS.GRID, gridData)
    }

    const records = allRecords
      .filter(r => r.plotId === plotId)
      .slice(-30)
      .reverse()
      .map(r => {
        const stageInfo = r.stage ? GROWTH_STAGE_MAP[r.stage] : null
        return {
          ...r,
          typeInfo: ACTIVITY_TYPE_MAP[r.type] || { label: r.type, icon: '📝' },
          stageInfo,
          stageLabel: stageInfo ? stageInfo.label : ''
        }
      })

    // 统计各生长阶段的作物数
    const growthMap = {}
    grid.forEach(cell => {
      if (cell.crop) {
        growthMap[cell.crop] = (growthMap[cell.crop] || 0) + 1
      }
    })
    const cropList = Object.keys(growthMap).map(name => ({
      name, count: growthMap[name]
    }))
    const hasCrops = cropList.length > 0

    this.setData({ plot, grid, records, vegetables: allVeg, cropList, hasCrops })
  },

  // ===== 九宫格操作 =====
  onCellTap(e) {
    const { cellId } = e.currentTarget.dataset
    const cell = this.data.grid.find(c => c.id === cellId)
    if (!cell) return
    if (cell.crop) {
      wx.showActionSheet({
        itemList: ['更换作物', '移除作物'],
        success: (res) => {
          if (res.tapIndex === 0) this.showAssignCropDialog(cell)
          else if (res.tapIndex === 1) this.removeCropFromCell(cellId)
        }
      })
    } else {
      this.showAssignCropDialog(cell)
    }
  },

  showAssignCropDialog(cell) {
    wx.showModal({
      title: `格子 ${cell.label}`,
      content: '输入作物名称：',
      editable: true,
      placeholderText: '例：番茄、小白菜',
      success: (res) => {
        if (res.confirm && res.content.trim()) {
          this.assignCrop(cell.id, res.content.trim())
        }
      }
    })
  },

  assignCrop(cellId, cropName) {
    const gridData = storage.get(STORAGE_KEYS.GRID, {})
    const plotId = this.data.plotId
    const grid = gridData[plotId] || []
    const idx = grid.findIndex(c => c.id === cellId)
    if (idx > -1) {
      grid[idx].crop = cropName
      gridData[plotId] = grid
      storage.set(STORAGE_KEYS.GRID, gridData)

      // 同步更新 plots 的 crops 列表
      const plots = storage.get(STORAGE_KEYS.PLOTS, [])
      const pIdx = plots.findIndex(p => p.id === plotId)
      if (pIdx > -1) {
        const crops = [...new Set(grid.filter(c => c.crop).map(c => c.crop))]
        plots[pIdx].crops = crops
        storage.set(STORAGE_KEYS.PLOTS, plots)
      }

      this.loadData()
      wx.showToast({ title: `✅ ${cropName}`, icon: 'none', duration: 1200 })
    }
  },

  removeCropFromCell(cellId) {
    const gridData = storage.get(STORAGE_KEYS.GRID, {})
    const plotId = this.data.plotId
    const grid = gridData[plotId] || []
    const idx = grid.findIndex(c => c.id === cellId)
    if (idx > -1) {
      grid[idx].crop = ''
      gridData[plotId] = grid
      storage.set(STORAGE_KEYS.GRID, gridData)

      const plots = storage.get(STORAGE_KEYS.PLOTS, [])
      const pIdx = plots.findIndex(p => p.id === plotId)
      if (pIdx > -1) {
        const crops = [...new Set(grid.filter(c => c.crop).map(c => c.crop))]
        plots[pIdx].crops = crops
        storage.set(STORAGE_KEYS.PLOTS, plots)
      }

      this.loadData()
      wx.showToast({ title: '已移除', icon: 'success' })
    }
  },

  // ===== 增加分段 =====
  addSection() {
    const gridData = storage.get(STORAGE_KEYS.GRID, {})
    const plotId = this.data.plotId
    const grid = gridData[plotId] || []
    const nextNum = grid.length + 1
    grid.push({ id: `cell_${nextNum}`, label: `${nextNum}区`, crop: '' })
    gridData[plotId] = grid
    storage.set(STORAGE_KEYS.GRID, gridData)
    this.loadData()
  },

  // ===== 地块名称编辑 =====
  showEditNameDialog() {
    this.setData({ showEditName: true, editName: this.data.plot.name })
  },
  onEditNameInput(e) {
    this.setData({ editName: e.detail.value })
  },
  confirmEditName() {
    const { plotId, editName } = this.data
    if (!editName.trim()) { wx.showToast({ title: '名称不能为空', icon: 'none' }); return }
    const plots = storage.get(STORAGE_KEYS.PLOTS, [])
    const idx = plots.findIndex(p => p.id === plotId)
    if (idx > -1) {
      plots[idx].name = editName.trim()
      storage.set(STORAGE_KEYS.PLOTS, plots)
      this.setData({ showEditName: false })
      this.loadData()
      wx.showToast({ title: '修改成功', icon: 'success' })
    }
  },
  cancelEditName() { this.setData({ showEditName: false }) },

  // ===== 记录操作 =====
  addRecord() {
    wx.navigateTo({ url: `/pages/records/add?plotId=${this.data.plotId}` })
  },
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
