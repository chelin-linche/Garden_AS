const storage = require('../../utils/storage')
const { VEGETABLE_CATEGORY_MAP, STORAGE_KEYS, SAMPLE_VEGETABLES } = require('../../utils/constant')

Page({
  data: {
    vegetable: null,
    showEdit: false,
    editForm: {}
  },

  onLoad(options) {
    this.setData({ vegId: options.id })
    this.loadData()
  },

  loadData() {
    const { vegId } = this.data
    const vegetables = storage.get(STORAGE_KEYS.VEGETABLES, SAMPLE_VEGETABLES)
    const veg = vegetables.find(v => v.id === vegId)
    if (veg) {
      veg.categoryInfo = VEGETABLE_CATEGORY_MAP[veg.category] || { label: veg.category }
    }
    this.setData({ vegetable: veg })
  },

  showEditDialog() {
    const { vegetable } = this.data
    this.setData({
      showEdit: true,
      editForm: { ...vegetable }
    })
  },

  onEditField(e) {
    const { field } = e.currentTarget.dataset
    const editForm = { ...this.data.editForm, [field]: e.detail.value }
    this.setData({ editForm })
  },

  saveEdit() {
    const { vegId, editForm } = this.data
    if (!editForm.name.trim()) {
      wx.showToast({ title: '名称不能为空', icon: 'none' })
      return
    }
    const vegetables = storage.get(STORAGE_KEYS.VEGETABLES, [])
    const idx = vegetables.findIndex(v => v.id === vegId)
    if (idx > -1) {
      vegetables[idx] = { ...vegetables[idx], ...editForm }
      storage.set(STORAGE_KEYS.VEGETABLES, vegetables)
    } else {
      editForm.id = storage.generateId()
      vegetables.push(editForm)
      storage.set(STORAGE_KEYS.VEGETABLES, vegetables)
    }
    this.setData({ showEdit: false })
    this.loadData()
    wx.showToast({ title: '保存成功', icon: 'success' })
  },

  cancelEdit() {
    this.setData({ showEdit: false })
  }
})
