/**
 * API接口管理
 * 统一管理所有接口调用
 */

import httpClient from '../utils/request.js'
import { aesCipher } from '../utils/index.js'

/**
 * 加密数据并发送POST请求的公用方法
 * @param {string} url - 请求URL
 * @param {Object} data - 原始数据对象
 * @param {Object} options - 额外选项
 * @returns {Promise} 请求Promise
 */
async function encryptedPost(url, data = {}, options = {}) {
  try {
    // 1. 加密数据
    const encryptedData = aesCipher.aesEncryptString(JSON.stringify(data))
    
    // 2. 转换为表单格式
    const formData = `data=${encodeURIComponent(encryptedData)}`
    
    // 3. 设置请求头
    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
      'deviceType': '2',
      ...options.header
    }
    
    // 4. 发送请求
    const result = await httpClient.post(url, formData, {
      header: headers,
      ...options
    })
    
    return result
  } catch (error) {
    console.error(`[请求失败] ${url}:`, error)
    throw error
  }
}

/**
 * 处理兼容多种数据格式的加密POST请求
 * 为了保持向后兼容，支持直接传入加密数据的方式
 * @param {string} url - 请求URL
 * @param {*} data - 数据（可以是对象、字符串或已加密数据）
 * @param {Object} options - 额外选项
 * @returns {Promise} 请求Promise
 */
async function compatibleEncryptedPost(url, data = {}, options = {}) {
  // 判断传入的数据格式
  let formData
  let headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'deviceType': '2',
    ...options.header
  }
  
  if (typeof data === 'string') {
    // 如果已经是字符串格式（如 "data=加密字符串"），直接使用
    formData = data
  } else if (data && typeof data === 'object' && data.data) {
    // 如果是对象格式 {data: "加密字符串"}，转换为表单格式
    formData = `data=${encodeURIComponent(data.data)}`
  } else {
    // 其他情况，假设是原始数据对象，进行加密处理
    return encryptedPost(url, data, options)
  }
  
  try {
    const result = await httpClient.post(url, formData, {
      header: headers,
      ...options
    })
    
    return result
  } catch (error) {
    console.error(`[请求失败] ${url}:`, error)
    throw error
  }
}

/**
 * 商店相关接口
 */
export const storeApi = {
  /**
   * 获取商店中心信息
   * @param {Object} data - 请求数据（包含storeId和userId等参数）
   * @returns {Promise} 请求Promise
   */
  async getStoreCenterInfo(data = {}) {
    // 支持多种调用方式：直接传入原始数据或已加密数据
    return compatibleEncryptedPost('appuser/mini_store/getStoreCenterInfo', data)
  },

  /**
   * 获取商铺基础信息
   * @param {Object} data - 请求数据（包含sellerId、latitude、longitude、userId等参数）
   * @returns {Promise} 请求Promise
   */
  async getStoreBaseInfo(data = {}) {
    // 支持多种调用方式：直接传入原始数据或已加密数据
    return compatibleEncryptedPost('appuser/mini_store/baseInfo', data)
  },

  /**
   * 获取商铺分类列表
   * @param {Object} data - 请求数据
   * @param {string} data.cateType - 类别 1-全部商品 2-促销商品 3-新品上市
   * @param {string} data.sellerId - 商铺ID
   * @returns {Promise} 请求Promise
   */
  async getStoreCategoryList(data = {}) {
    // 支持多种调用方式：直接传入原始数据或已加密数据
    return compatibleEncryptedPost('appuser/mini_store/getStoreCategory', data)
  },

  /**
   * 获取商铺商品列表
   * @param {Object} data - 请求数据
   * @param {string} data.userId - 用户ID
   * @param {string} data.sellerId - 商铺ID
   * @param {string} data.searchType - 类型 1-全部商品 2-促销商品 3-新品上市 4-团购
   * @param {string} data.commodityQuery - 商品查询条件
   * @param {number} data.offset - 分页偏移量
   * @param {number} data.limit - 分页大小
   * @param {string} data.commodityCategoryThrId - 商品分类三级ID
   * @returns {Promise} 请求Promise
   */
  async getStoreCommodityList(data = {}) {
    // 支持多种调用方式：直接传入原始数据或已加密数据
    return compatibleEncryptedPost('appuser/mini_store/getStoreCommodityList', data)
  },

  /**
   * 搜索店铺
   * @param {Object} data - 请求数据
   * @param {string} data.companyName - 公司/店铺名称
   * @returns {Promise} 请求Promise
   */
  async searchStore(data = {}) {
    // 支持多种调用方式：直接传入原始数据或已加密数据
    return compatibleEncryptedPost('appuser/mini_store/searchStore', data)
  }
}

/**
 * 用户相关接口
 */
export const userApi = {
  /**
   * 用户登录
   * @param {Object} data - 登录数据（包含account和password）
   * @returns {Promise} 请求Promise
   */
  async login(data) {
    try {
      // 使用兼容方法支持多种调用方式
      const result = await compatibleEncryptedPost('appuser/web_pcUser/login', data)
      
      // 检查登录是否成功并自动保存access_token
      if (result && result.head && result.head.respCode === '0000000') {
        // 登录成功，检查是否有access_token
        if (result.body && result.body.access_token) {
          // 自动保存access_token到本地存储
          httpClient.setAccessToken(result.body.access_token)
          console.log('登录成功，已自动保存access_token:', result.body.access_token)
        }
      }
      
      return result
    } catch (error) {
      console.error('登录请求失败:', error)
      throw error
    }
  },

  /**
   * 获取用户信息
   * @param {Object} params - 请求参数
   * @returns {Promise} 请求Promise
   */
  getUserInfo(params = {}) {
    return httpClient.get('user/info', params)
  },

  /**
   * 更新用户信息
   * @param {Object} data - 用户数据
   * @returns {Promise} 请求Promise
   */
  updateUserInfo(data) {
    return httpClient.put('user/info', data)
  },

  /**
   * 微信登录
   * @param {Object} data - 微信登录数据
   * @param {string} data.code - 微信授权码
   * @returns {Promise} 请求Promise
   */
  async wechatLogin(data) {
    try {
      // 使用兼容方法支持多种调用方式
      const result = await compatibleEncryptedPost('appuser/mini_pcUser/login', data)

      // 检查登录是否成功并自动保存access_token
      if (result && result.head && result.head.respCode === '0000000') {
        // 登录成功，检查是否有access_token
        if (result.body && result.body.access_token) {
          // 自动保存access_token到本地存储
          httpClient.setAccessToken(result.body.access_token)
          console.log('微信登录成功，已自动保存access_token:', result.body.access_token)
        }
      }

      return result
    } catch (error) {
      console.error('微信登录请求失败:', error)
      throw error
    }
  },

  /**
   * 获取手机验证码
   * @param {Object} data - 请求数据
   * @param {string} data.telephone - 手机号码
   * @returns {Promise} 请求Promise
   */
  async getTelCode(data = {}) {
    return compatibleEncryptedPost('appuser/web_temCode/getTelCode',data)
  },

  /**
   * 手机验证码登录
   * @param {Object} data - 登录数据
   * @param {string} data.phone - 手机号码
   * @param {string} data.code - 验证码
   * @returns {Promise} 请求Promise
   */
  async codeLogin(data) {
    try {
      // 使用兼容方法支持多种调用方式
      const result = await compatibleEncryptedPost('appuser/mini_pcUser/codeLogin', data)

      // 检查登录是否成功并自动保存access_token
      if (result && result.head && result.head.respCode === '0000000') {
        // 登录成功，检查是否有access_token
        if (result.body && result.body.access_token) {
          // 自动保存access_token到本地存储
          httpClient.setAccessToken(result.body.access_token)
          console.log('验证码登录成功，已自动保存access_token:', result.body.access_token)
        }
      }

      return result
    } catch (error) {
      console.error('验证码登录请求失败:', error)
      throw error
    }
  },

  /**
   * 获取收货地址列表
   * @param {Object} data - 请求数据
   * @param {string} data.userId - 用户ID
   * @returns {Promise} 请求Promise
   */
  async getAddressList(data = {}) {
    return compatibleEncryptedPost('appuser/mini_user/listShippingAddress', data)
  },

  /**
   * 设置默认地址
   * @param {Object} data - 请求数据
   * @param {string} data.id - 地址ID
   * @param {string} data.userId - 用户ID
   * @returns {Promise} 请求Promise
   */
  async setDefaultAddress(data = {}) {
    return compatibleEncryptedPost('appuser/mini_user/UpdateAddressDefalut', data)
  },

  /**
   * 删除收货地址
   * @param {Object} data - 请求数据
   * @param {string} data.id - 地址ID
   * @param {string} data.userId - 用户ID
   * @returns {Promise} 请求Promise
   */
  async deleteAddress(data = {}) {
    return compatibleEncryptedPost('appuser/mini_user/deleteShippingAddress', data)
  },

  /**
   * 新增收货地址
   * @param {Object} data - 地址数据
   * @returns {Promise} 请求Promise
   */
  async addAddress(data = {}) {
    return compatibleEncryptedPost('appuser/mini_user/insertUpdateShippingAddress', data)
  },

  /**
   * 更新收货地址
   * @param {Object} data - 地址数据
   * @returns {Promise} 请求Promise
   */
  async updateAddress(data = {}) {
    return compatibleEncryptedPost('appuser/mini_user/insertUpdateShippingAddress', data)
  },

  /**
   * 获取应用介绍
   * @param {Object} data - 请求数据（可选）
   * @returns {Promise} 请求Promise
   */
  async getAppIntroduce(data = {}) {
    return compatibleEncryptedPost('appuser/mini_user/getAppIntroduce', data)
  },

  /**
   * 注销用户账号
   * @param {Object} data - 请求数据
   * @param {string} data.userId - 用户ID
   * @returns {Promise} 请求Promise
   */
  async deleteUser(data = {}) {
    return compatibleEncryptedPost('appuser/web_pcUser/deleteUser', data)
  }
}

/**
 * 商品相关接口
 */
export const productApi = {
  /**
   * 获取商品列表
   * @param {Object} params - 请求参数
   * @returns {Promise} 请求Promise
   */
  getProductList(params = {}) {
    return httpClient.get('product/list', params)
  },

  /**
   * 获取商品详情
   * @param {string|number} id - 商品ID
   * @returns {Promise} 请求Promise
   */
  getProductDetail(id) {
    return httpClient.get(`product/detail/${id}`)
  }
}

/**
 * 订单相关接口
 */
export const orderApi = {
  /**
   * 获取买家订单列表
   * @param {Object} data - 请求数据
   * @param {string} data.userId - 用户id
   * @param {string} data.isBuyerSeller - 1采购 2销售
   * @param {string} data.orderCategory - 订单分类：1询盘；2订单
   * @param {string} data.orderStatus - 我的采购状态 0:未完成；1进行中；2已完成；3已删除；4:app退换
   * @param {number} data.offset - 页码
   * @param {number} data.limit - 每页条数
   * @param {string} data.queryKey - 搜索关键字
   * @returns {Promise} 请求Promise
   */
  async getBuyerOrderList(data = {}) {
    return compatibleEncryptedPost('appuser/mini_user/orderList', data)
  },

  /**
   * 删除未完成订单
   * @param {Object} data - 请求数据
   * @param {string} data.orderId - 订单ID
   * @param {string} data.userId - 用户ID
   * @returns {Promise} 请求Promise
   */
  async deleteUnFinishOrder(data = {}) {
    return compatibleEncryptedPost('appuser/buyer/deleteUnFinishOrder', data)
  },

  /**
   * 获取订单列表（旧接口，保持兼容）
   * @param {Object} params - 请求参数
   * @returns {Promise} 请求Promise
   */
  getOrderList(params = {}) {
    return httpClient.get('order/list', params)
  },

  /**
   * 创建订单
   * @param {Object} data - 订单数据
   * @returns {Promise} 请求Promise
   */
  createOrder(data) {
    return httpClient.post('order/create', data)
  },

  /**
   * 获取订单详情
   * @param {string|number} id - 订单ID
   * @returns {Promise} 请求Promise
   */
  getOrderDetail(id) {
    return httpClient.get(`order/detail/${id}`)
  },

  /**
   * 获取订单详情
   * @param {Object} data - 请求数据
   * @param {string} data.id - 订单ID
   * @param {number} data.type - 类型（固定为1）
   * @returns {Promise} 请求Promise
   */
  async getOrderInfoDetail(data = {}) {
    return compatibleEncryptedPost('appuser/orderLogic/getOrderInfoDetail', data)
  },

  /**
   * 通用订单操作接口
   * @param {string} url - 接口URL（从button.url获取）
   * @param {Object} data - 请求数据
   * @param {string} data.id - 订单ID
   * @param {string} data.buttonId - 按钮ID
   * @param {string} data.userId - 用户ID
   * @returns {Promise} 请求Promise
   */
  async executeOrderAction(url, data = {}) {
    // 移除URL开头的斜杠并添加appuser前缀
    const apiUrl = `appuser${url}`;
    return compatibleEncryptedPost(apiUrl, data)
  },

  /**
   * 提交退款申请
   * @param {Object} data - 退款数据
   * @param {string} data.id - 订单ID
   * @param {string} data.refundCategory - 退款类型
   * @param {string} data.refundPic - 退款图片URL（多个用逗号分隔）
   * @param {string} data.refundVideo - 退款视频URL
   * @param {string} data.refundRemark - 退款备注
   * @returns {Promise} 请求Promise
   */
  async commitRefund(data = {}) {
    return compatibleEncryptedPost('appuser/buyer/commitRefund', data)
  },

  /**
   * 提交正式订单
   * @param {Object} data - 订单数据
   * @param {string} data.proOrderId - 预订单ID
   * @param {string} data.addressId - 收货地址ID
   * @param {string} data.sendType - 配送方式 1：自提 2：配送 3：无
   * @param {string} data.sendDistance - 距离（米）
   * @param {string} data.distance - 距离描述（如"1063.60公里"）
   * @param {string} data.jsonStr - 店铺备注json字符串 [{"sellerUserId":"xxx","remark":"xxx"}]
   * @param {string} data.userId - 用户ID
   * @returns {Promise} 请求Promise
   */
  async proInsertOrder(data = {}) {
    return compatibleEncryptedPost('appuser/mini_order/proInsertOrder', data)
  },

  /**
   * 获取商家支付方式
   * @param {Object} data - 请求数据
   * @param {string} data.id - 订单ID
   * @returns {Promise} 请求Promise
   */
  async getPayMethod(data = {}) {
    return compatibleEncryptedPost('appuser/mini_order/getPayMethod', data)
  }
  ,
  /**
   * 获取骑手位置与距离
   * @param {Object} data
   * @param {string} data.orderId - 订单ID
   */
  async getDistance(data = {}) {
    return compatibleEncryptedPost('appuser/buyerCenter/getDistance', data)
  }
  ,
  /**
   * 线下支付确认
   * @param {Object} data
   * @param {string} data.id - 订单主键ID
   * @param {string} data.payMethod - 支付方式：1微信 2支付宝 3询价/款到发货 4询价/货到付款 5询价/月结
   * @param {string} [data.content] - 备注信息
   */
  async payForCash(data = {}) {
    return compatibleEncryptedPost('appuser/mini_order/payForCash', data)
  },

  /**
   * 微信支付上传确认
   * @param {Object} data
   * @param {string} data.id - 订单主键ID
   * @param {string} data.payMethod - 支付方式：1微信 3询价/款到发货 4询价/货到付款 5询价/月结
   * @param {string} [data.content] - 备注信息
   */
  async uploadPay(data = {}) {
    return compatibleEncryptedPost('appuser/mini_order/uploadPay', data)
  }
}

/**
 * 评论相关接口
 */
export const evaluateApi = {
  /**
   * 获取评论标签列表
   * @returns {Promise} 返回包含goodList和badList的数据
   */
  async getEvaluateList() {
    return compatibleEncryptedPost('appuser/web_evaluate/getEvaluateList', {})
  },

  /**
   * 提交订单评论
   * @param {Object} data - 评论数据
   * @param {string} data.evaluateType - 评论类型（1-正面，2-负面）
   * @param {string} data.orderId - 订单ID
   * @param {string} data.evaluates - 评论内容（多个用逗号分隔）
   * @param {string} data.userId - 用户ID
   * @returns {Promise} 请求Promise
   */
  async insertEvaluateByOrderId(data = {}) {
    return compatibleEncryptedPost('appuser/web_evaluate/insertEvaluateByOrderId', data)
  }
}

/**
 * 小程序用户相关接口
 */
export const miniPcApi = {
  /**
   * 获取openid
   * @param {Object} data - 请求数据
   * @param {string} data.code - wx.login获取的code
   * @returns {Promise} 请求Promise
   */
  async getOpenId(data = {}) {
    const result = await compatibleEncryptedPost('appuser/mini_pcUser/getOpenId', data)
    if (result && result.head && result.head.respCode === '0000000') {
      const body = result.body
      if (body && typeof body === 'object') {
        if (body.access_token) {
          httpClient.setAccessToken(body.access_token)
        }
        try {
          const oid = body.account || body.openid || body.openId || ''
          if (oid) uni.setStorageSync('openid', oid)
          if (body.userId) uni.setStorageSync('userId', body.userId)
          uni.setStorageSync('userInfo', body)
          if (body.userAvatar !== undefined) uni.setStorageSync('userAvatar', body.userAvatar)
          if (body.companyName !== undefined) uni.setStorageSync('companyName', body.companyName)
          if (body.userType !== undefined) uni.setStorageSync('userType', body.userType)
          try {
            const app = getApp()
            if (app && app.$vm && typeof app.$vm.login === 'function') {
              app.$vm.login(body)
            }
          } catch (_) {}
        } catch (_) {}
      }
    }
    return result
  }
}

/**
 * 小程序相关接口
 */
export const miniProgramApi = {
/**
   * 获取小程序码(无限制) - 后端直接返回文件流
   * @param {Object} data - 请求数据
   * @param {string} data.scene - 场景参数,最大32个可见字符,只支持数字、大小写英文及部分特殊字符
   * @param {string} data.page - 页面路径,默认pages/index/index
   * @param {boolean} data.check_path - 是否检查page是否存在,默认true
   * @param {string} data.env_version - 小程序版本:release正式版,trial体验版,develop开发版
   * @param {number} data.width - 二维码宽度,单位px,默认430,最小280,最大1280
   * @param {boolean} data.auto_color - 是否自动配置线条颜色,默认false
   * @param {Object} data.line_color - auto_color为false时生效,线条颜色{"r":"xxx","g":"xxx","b":"xxx"}
   * @param {boolean} data.is_hyaline - 是否需要透明底色,默认false
   * @returns {Promise} 请求Promise,返回base64图片字符串
   */
async getWxacodeUnlimit(data = {}) {
  try {
    const arrayBuffer = await httpClient.post('appuser/mini_app/getwxacodeunlimit', data, {
      responseType: 'arraybuffer',
      header: {
        'deviceType': '2'
      }
    })

    // 将ArrayBuffer转换为base64
    const uint8Array = new Uint8Array(arrayBuffer)
    const base64 = uni.arrayBufferToBase64(uint8Array)

    // 返回data URL格式的图片
    return `data:image/png;base64,${base64}`
  } catch (error) {
    console.error('获取小程序码失败:', error)
    throw error
  }
}
}

// 导出HTTP客户端实例，用于设置token等操作
export { httpClient }

// 默认导出所有API
export default {
  store: storeApi,
  user: userApi,
  product: productApi,
  order: orderApi,
  evaluate: evaluateApi,
  mini_pc: miniPcApi,
  httpClient
}
