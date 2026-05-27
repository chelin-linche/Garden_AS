const storage = require('../../utils/storage')
const { STORAGE_KEYS, COST_CATEGORIES } = require('../../utils/constant')

Page({
  data: {
    harvests: [],
    costs: [],
    stats: { totalHarvests: 0, totalKg: 0, totalCost: 0, totalIncome: 0, netProfit: 0 },
    tab: 'harvest', // harvest | cost
    showDeleteModal: false,
    deleteTarget: null
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const harvests = storage.get(STORAGE_KEYS.HARVEST, []).slice().reverse()
    const costs = storage.get(STORAGE_KEYS.COSTS, []).slice().reverse()

    const totalKg = harvests.reduce((s, h) => s + (parseFloat(h.weight) || 0), 0)
    const totalCost = costs.reduce((s, c) => s + (parseFloat(c.amount) || 0), 0)
    // 简单按 10元/斤 估算等价收入
    const estimatedIncome = totalKg * 10

    this.setData({
      harvests,
      costs,
      stats: {
        totalHarvests: harvests.length,
        totalKg: Math.round(totalKg * 10) / 10,
        totalCost: Math.round(totalCost),
        totalIncome: Math.round(estimatedIncome),
        netProfit: Math.round(estimatedIncome - totalCost)
      }
    })
  },

  switchTab(e) {
    const { tab } = e.currentTarget.dataset
    this.setData({ tab })
  },

  deleteItem(e) {
    const { type, id } = e.currentTarget.dataset
    this.setData({
      showDeleteModal: true,
      deleteTarget: { type, id }
    })
  },

  confirmDelete() {
    const { deleteTarget } = this.data
    if (!deleteTarget) return
    if (deleteTarget.type === 'harvest') {
      const harvests = storage.get(STORAGE_KEYS.HARVEST, [])
      storage.set(STORAGE_KEYS.HARVEST, harvests.filter(h => h.id !== deleteTarget.id))
    } else {
      const costs = storage.get(STORAGE_KEYS.COSTS, [])
      storage.set(STORAGE_KEYS.COSTS, costs.filter(c => c.id !== deleteTarget.id))
    }
    this.setData({ showDeleteModal: false, deleteTarget: null })
    this.loadData()
    wx.showToast({ title: '已删除', icon: 'success' })
  },

  cancelDelete() {
    this.setData({ showDeleteModal: false, deleteTarget: null })
  },

  addHarvest() {
    wx.navigateTo({ url: '/pages/harvest/add?type=harvest' })
  },

  addCost() {
    wx.navigateTo({ url: '/pages/harvest/add?type=cost' })
  },

  goToVegetables() {
    wx.navigateTo({ url: '/pages/vegetables/index' })
  }
})
