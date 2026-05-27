// ========== 操作类型 ==========
const ACTIVITY_TYPES = [
  { value: 'sow', label: '播种', icon: '🌱' },
  { value: 'water', label: '浇水', icon: '💧' },
  { value: 'fertilize', label: '施肥', icon: '🌿' },
  { value: 'pest', label: '除虫', icon: '🐛' },
  { value: 'harvest', label: '收获', icon: '🧺' },
  { value: 'weed', label: '除草', icon: '🌾' },
  { value: 'prune', label: '修剪', icon: '✂️' },
  { value: 'other', label: '其他', icon: '📝' }
]

const ACTIVITY_TYPE_MAP = {}
ACTIVITY_TYPES.forEach(t => { ACTIVITY_TYPE_MAP[t.value] = t })

// ========== 生长阶段 ==========
const GROWTH_STAGES = [
  { value: 'seedling', label: '育苗期', icon: '🌱', color: '#81C784' },
  { value: 'growing', label: '成长期', icon: '🌿', color: '#4CAF50' },
  { value: 'flowering', label: '开花期', icon: '🌼', color: '#FFB74D' },
  { value: 'harvest', label: '采收期', icon: '🧺', color: '#FF8A65' }
]
const GROWTH_STAGE_MAP = {}
GROWTH_STAGES.forEach(s => { GROWTH_STAGE_MAP[s.value] = s })

// ========== 浇水周期（天），按蔬菜品类 ==========
const WATERING_CYCLES = {
  leafy: 2,    // 叶菜类 2天一浇
  fruit: 3,    // 瓜果类 3天一浇
  root: 3,     // 根茎类 3天一浇
  herb: 2      // 香草类 2天一浇
}

// ========== 蔬菜分类 ==========
const VEGETABLE_CATEGORIES = [
  { value: 'leafy', label: '叶菜类' },
  { value: 'fruit', label: '瓜果类' },
  { value: 'root', label: '根茎类' },
  { value: 'herb', label: '香草类' }
]
const VEGETABLE_CATEGORY_MAP = {}
VEGETABLE_CATEGORIES.forEach(c => { VEGETABLE_CATEGORY_MAP[c.value] = c })

// ========== 成本类别 ==========
const COST_CATEGORIES = [
  { value: 'seed', label: '种子/苗', icon: '🌱' },
  { value: 'fertilizer', label: '肥料', icon: '🧪' },
  { value: 'tool', label: '工具/耗材', icon: '🔧' },
  { value: 'rent', label: '租金', icon: '🏠' },
  { value: 'other', label: '其他', icon: '📝' }
]

// ========== 天气告警配置 ==========
const WEATHER_ALERTS = {
  heatThreshold: 32,        // 高温阈值 °C
  heatAlertDays: 2,         // 连续几天触发警告
  windAlertLevel: 7,        // 大风预警等级（风力）
  heatAlertText: '🔥 楼顶暴晒警告：今日必须拉防晒网 / 深度浇水！',
  windAlertText: '💨 大风预警：请加固西红柿爬藤架，收好松散物品！',
  rainAlertText: '🌧️ 暴雨预警：检查排水口是否堵塞，幼苗注意防护！'
}

// ========== 默认地块 ==========
const DEFAULT_PLOTS = [
  { id: 'plot_1', name: '1号地', location: '东侧', area: 10, status: 'active' },
  { id: 'plot_2', name: '2号地', location: '西侧', area: 10, status: 'active' }
]

// ========== 地块分段默认布局（沿长边分成4份） ==========
function createDefaultGrid() {
  const cells = []
  for (let i = 1; i <= 4; i++) {
    cells.push({ id: `cell_${i}`, label: `${i}区`, crop: '' })
  }
  return cells
}

// ========== 存储 Key ==========
const STORAGE_KEYS = {
  PLOTS: 'plots',
  RECORDS: 'records',
  VEGETABLES: 'vegetables',
  TASKS: 'tasks',
  HARVEST: 'harvest',
  COSTS: 'costs',
  GRID: 'plot_grid',
  WATERING: 'watering_log',
  WEATHER: 'weather_data',
  INITIALIZED: 'initialized'
}

// ========== 内置蔬菜品种库 ==========
const SAMPLE_VEGETABLES = [
  { id: 'veg_1', name: '小白菜', category: 'leafy', season: '春/秋', days: '25-30', tips: '喜凉爽，保持土壤湿润', icon: '🥬' },
  { id: 'veg_2', name: '生菜', category: 'leafy', season: '春/秋', days: '30-45', tips: '不耐高温，夏季需遮阴', icon: '🥗' },
  { id: 'veg_3', name: '番茄', category: 'fruit', season: '春', days: '60-80', tips: '需要搭架支撑，喜阳光充足', icon: '🍅' },
  { id: 'veg_4', name: '黄瓜', category: 'fruit', season: '春/夏', days: '50-70', tips: '需搭架引蔓，注意白粉病', icon: '🥒' },
  { id: 'veg_5', name: '辣椒', category: 'fruit', season: '春', days: '60-90', tips: '喜温暖，结果期需充足磷钾肥', icon: '🌶️' },
  { id: 'veg_6', name: '胡萝卜', category: 'root', season: '春/秋', days: '70-100', tips: '土层需深厚疏松，间苗要及时', icon: '🥕' },
  { id: 'veg_7', name: '茄子', category: 'fruit', season: '春', days: '60-80', tips: '喜高温，注意红蜘蛛防治', icon: '🍆' },
  { id: 'veg_8', name: '香菜', category: 'herb', season: '春/秋', days: '25-35', tips: '种子需压碎播种，出苗慢', icon: '🌿' },
  { id: 'veg_9', name: '菠菜', category: 'leafy', season: '春/秋/冬', days: '30-50', tips: '耐寒性强，高温易抽薹', icon: '🥬' },
  { id: 'veg_10', name: '豆角', category: 'fruit', season: '春/夏', days: '55-75', tips: '需搭架，开花结荚期需水量大', icon: '🫘' },
  { id: 'veg_11', name: '韭菜', category: 'leafy', season: '春/夏/秋', days: '30-40', tips: '多年生，割一茬长一茬', icon: '🌱' },
  { id: 'veg_12', name: '空心菜', category: 'leafy', season: '夏', days: '20-30', tips: '耐热不耐寒，可多次采收', icon: '🥬' },
  { id: 'veg_13', name: '杭椒', category: 'fruit', season: '春/夏', days: '55-70', tips: '喜温暖光照，结果多', icon: '🌶️' },
  { id: 'veg_14', name: '圣女果', category: 'fruit', season: '春', days: '60-80', tips: '需搭架，喜磷钾肥', icon: '🍅' }
]

module.exports = {
  ACTIVITY_TYPES, ACTIVITY_TYPE_MAP,
  GROWTH_STAGES, GROWTH_STAGE_MAP,
  WATERING_CYCLES,
  VEGETABLE_CATEGORIES, VEGETABLE_CATEGORY_MAP,
  COST_CATEGORIES,
  WEATHER_ALERTS,
  DEFAULT_PLOTS,
  STORAGE_KEYS,
  SAMPLE_VEGETABLES,
  createDefaultGrid
}
