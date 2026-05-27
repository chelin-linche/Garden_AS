const storage = require('./utils/storage')
const { DEFAULT_PLOTS, STORAGE_KEYS, SAMPLE_VEGETABLES, createDefaultGrid } = require('./utils/constant')

App({
  globalData: {
    todayTasks: []
  },

  onLaunch() {
    const initialized = storage.get(STORAGE_KEYS.INITIALIZED)
    if (!initialized) {
      const plots = DEFAULT_PLOTS.map(p => ({
        ...p,
        crops: [],
        createdAt: storage.now()
      }))
      storage.set(STORAGE_KEYS.PLOTS, plots)
      storage.set(STORAGE_KEYS.RECORDS, [])
      storage.set(STORAGE_KEYS.VEGETABLES, SAMPLE_VEGETABLES)
      storage.set(STORAGE_KEYS.TASKS, [])
      storage.set(STORAGE_KEYS.HARVEST, [])
      storage.set(STORAGE_KEYS.COSTS, [])
      storage.set(STORAGE_KEYS.WATERING, {})
      storage.set(STORAGE_KEYS.WEATHER, [])

      // 初始化九宫格
      const gridData = {}
      DEFAULT_PLOTS.forEach(p => { gridData[p.id] = createDefaultGrid() })
      storage.set(STORAGE_KEYS.GRID, gridData)

      storage.set(STORAGE_KEYS.INITIALIZED, true)
    }
  }
})
