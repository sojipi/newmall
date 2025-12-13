/**
 * 商铺中心数据模型
 * 用于保存和管理商铺中心接口返回的数据结构
 */

// 商铺中心数据结构定义
export const StoreCenterDataModel = {
  /**
   * infoList 数据结构
   * 对应接口返回的 infoList 字段
   */
  infoList: {
    // 店铺广告描述
    storeAdverDesc: '',
    
    // 广告图片
    advertiseImg: '',
    
    // 其他图片
    otherImg: '',
    
    // 首张广告图片
    firstAdverImg: '',
    
    // 新品列表
    newGoodList: [],
    
    // 促销商品列表
    promotionGoodList: [],
    
    // 活动列表
    activityList: [],
    
    // 第二张广告图片
    secondAdverImg: '',
    
    // 服务图片
    serviceImg: '',
    
    // 推荐商品列表
    recommendedGoodList: []
  }
}

/**
 * 商品项数据结构
 * 用于标准化商品数据
 */
export const ProductItemModel = {
  /**
   * 创建标准化的商品项
   * @param {Object} data - 原始商品数据
   * @returns {Object} 标准化的商品项
   */
  create(data = {}) {
    return {
      // 商品ID
      id: data.id || '',
      
      // 商品名称
      commodityName: data.commodityName || '',
      
      // 商品图片URL
      fileUrl: data.fileUrl || '',
      
      // 商品价格
      price: data.price || '',
      
      // 是否已加入购物车 0-未加入 1-已加入
      hasShop: data.hasShop || 0,
      
      // 原始数据引用
      rawData: data
    }
  }
}

/**
 * 商铺中心数据管理器
 * 用于处理商铺中心数据的保存、获取和更新
 */
export class StoreCenterDataManager {
  constructor() {
    // 初始化数据存储
    this.data = this.initializeData()
  }
  
  /**
   * 初始化数据结构
   * @returns {Object} 初始化的数据结构
   */
  initializeData() {
    return {
      infoList: { ...StoreCenterDataModel.infoList },
      timestamp: null,
      storeId: null
    }
  }
  
  /**
   * 设置商铺中心数据
   * @param {Object} responseData - 接口返回的原始数据
   * @param {string} storeId - 店铺ID
   */
  setStoreCenterData(responseData, storeId = null) {
    if (!responseData || !responseData.infoList) {
      console.warn('无效的商铺中心数据:', responseData)
      return
    }
    
    const { infoList } = responseData
    
    // 标准化数据
    this.data = {
      infoList: {
        storeAdverDesc: infoList.storeAdverDesc || '',
        advertiseImg: infoList.advertiseImg || '',
        otherImg: infoList.otherImg || '',
        firstAdverImg: infoList.firstAdverImg || '',
        newGoodList: this.normalizeProductList(infoList.newGoodList || []),
        promotionGoodList: this.normalizeProductList(infoList.promotionGoodList || []),
        activityList: infoList.activityList || [],
        secondAdverImg: infoList.secondAdverImg || '',
        serviceImg: infoList.serviceImg || '',
        recommendedGoodList: this.normalizeProductList(infoList.recommendedGoodList || [])
      },
      timestamp: Date.now(),
      storeId: storeId
    }
    
    console.log('商铺中心数据已更新:', this.data)
  }
  
  /**
   * 标准化商品列表
   * @param {Array} productList - 原始商品列表
   * @returns {Array} 标准化的商品列表
   */
  normalizeProductList(productList) {
    if (!Array.isArray(productList)) {
      return []
    }
    
    return productList.map(item => ProductItemModel.create(item))
  }
  
  /**
   * 获取商铺中心数据
   * @returns {Object} 当前的商铺中心数据
   */
  getStoreCenterData() {
    return this.data
  }
  
  /**
   * 获取特定类型的商品列表
   * @param {string} type - 商品类型: 'new', 'promotion', 'recommended'
   * @returns {Array} 对应类型的商品列表
   */
  getProductListByType(type) {
    const { infoList } = this.data
    
    switch (type) {
      case 'new':
        return infoList.newGoodList
      case 'promotion':
        return infoList.promotionGoodList
      case 'recommended':
        return infoList.recommendedGoodList
      default:
        return []
    }
  }
  
  /**
   * 获取广告相关图片
   * @returns {Object} 广告图片对象
   */
  getAdvertiseImages() {
    const { infoList } = this.data
    return {
      firstAdverImg: infoList.firstAdverImg,
      secondAdverImg: infoList.secondAdverImg,
      advertiseImg: infoList.advertiseImg,
      otherImg: infoList.otherImg,
      serviceImg: infoList.serviceImg
    }
  }
  
  /**
   * 获取店铺广告描述
   * @returns {string} 店铺广告描述
   */
  getStoreAdverDesc() {
    return this.data.infoList.storeAdverDesc
  }
  
  /**
   * 检查数据是否过期
   * @param {number} maxAge - 最大有效时间（毫秒），默认5分钟
   * @returns {boolean} 是否过期
   */
  isDataExpired(maxAge = 5 * 60 * 1000) {
    if (!this.data.timestamp) {
      return true
    }
    
    return (Date.now() - this.data.timestamp) > maxAge
  }
  
  /**
   * 清除数据
   */
  clearData() {
    this.data = this.initializeData()
  }
  
  /**
   * 保存数据到本地存储
   * @param {string} key - 存储键名
   */
  saveToLocalStorage(key = 'storeCenterData') {
    try {
      uni.setStorageSync(key, JSON.stringify(this.data))
      console.log('商铺中心数据已保存到本地存储')
    } catch (error) {
      console.error('保存数据到本地存储失败:', error)
    }
  }
  
  /**
   * 从本地存储加载数据
   * @param {string} key - 存储键名
   */
  loadFromLocalStorage(key = 'storeCenterData') {
    try {
      const storedData = uni.getStorageSync(key)
      if (storedData) {
        this.data = JSON.parse(storedData)
        console.log('商铺中心数据已从本地存储加载')
        return true
      }
    } catch (error) {
      console.error('从本地存储加载数据失败:', error)
    }
    return false
  }
}

/**
 * 创建商铺中心数据管理器实例
 * @returns {StoreCenterDataManager} 数据管理器实例
 */
export function createStoreCenterDataManager() {
  return new StoreCenterDataManager()
}

/**
 * 处理商铺中心接口响应数据
 * @param {Object} response - 接口响应数据
 * @param {string} storeId - 店铺ID
 * @returns {Object} 处理后的数据
 */
export function processStoreCenterResponse(response, storeId = null) {
  const manager = createStoreCenterDataManager()
  manager.setStoreCenterData(response, storeId)
  return manager.getStoreCenterData()
}

/**
 * 示例数据结构（基于您提供的接口返回数据）
 */
export const exampleStoreCenterData = {
  infoList: {
    storeAdverDesc: "欢迎光临我的卖达客网店，即刻送货上门",
    advertiseImg: "",
    otherImg: "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17485072318075.jpeg",
    firstAdverImg: "",
    newGoodList: [],
    promotionGoodList: [
      {
        id: "1090590126238732288",
        commodityName: "双汇肘花火腿",
        fileUrl: "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17491198349851.jpeg",
        price: "¥12.5 /个",
        hasShop: 0
      },
      {
        id: "1090598941382283264",
        commodityName: "狗牙薯片零食",
        fileUrl: "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17491204176079.jpeg",
        price: "¥4.5 /袋",
        hasShop: 0
      }
    ],
    activityList: [],
    secondAdverImg: "",
    serviceImg: "",
    recommendedGoodList: [
      {
        id: "1089791973482696704",
        commodityName: "康师傅方便面（桶装）",
        fileUrl: "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17489371992153.jpg",
        price: "¥5.00 /桶",
        hasShop: 0
      },
      {
        id: "1090590126238732288",
        commodityName: "双汇肘花火腿",
        fileUrl: "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17491198349851.jpeg",
        price: "¥12.5 /个",
        hasShop: 0
      }
    ]
  }
}