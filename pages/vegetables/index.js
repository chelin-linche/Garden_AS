const storage = require('../../utils/storage')
const { VEGETABLE_CATEGORIES, VEGETABLE_CATEGORY_MAP, SAMPLE_VEGETABLES, STORAGE_KEYS } = require('../../utils/constant')

Page({
  data: {
    vegetables: [],
    filtered: [],
    categories: [],
    activeCategory: '',
    keyword: ''
  },

  onLoad() {
    // 分类列表数据
    this.setData({
      categories: VEGETABLE_CATEGORIES
    })
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const vegetables = storage.get(STORAGE_KEYS.VEGETABLES, SAMPLE_VEGETABLES)
    const enriched = vegetables.map(v => ({
      ...v,
      categoryInfo: VEGETABLE_CATEGORY_MAP[v.category] || { label: v.category }
    }))
    this.setData({ vegetables: enriched })
    this.applyFilter()
  },

  onCategoryTap(e) {
    const { category } = e.currentTarget.dataset
    const activeCategory = this.data.activeCategory === category ? '' : category
    this.setData({ activeCategory }, () => this.applyFilter())
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value.toLowerCase() }, () => this.applyFilter())
  },

  applyFilter() {
    let list = [...this.data.vegetables]
    if (this.data.activeCategory) {
      list = list.filter(v => v.category === this.data.activeCategory)
    }
    if (this.data.keyword) {
      list = list.filter(v => v.name.includes(this.data.keyword))
    }
    this.setData({ filtered: list })
  },

  goToDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/vegetables/detail?id=${id}` })
  }
})
