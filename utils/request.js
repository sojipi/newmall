/**
 * HTTP请求封装
 * 包含请求拦截器、响应拦截器、数据加解密等功能
 */

import aesCipher from './aes.js'
import { convertHttpToHttps } from './index.js'
import { API_CONFIG, STORAGE_CONFIG, ENV_CONFIG } from '../config/index.js'

class HttpClient {
  constructor() {
    this.baseURL = API_CONFIG.getActualBaseUrl()
    this.timeout = API_CONFIG.TIMEOUT
  this.accessToken = ''
  this.openid = ''
  this.ensureOpenIdPromise = null
  this.isEnsuringOpenId = false
    this.pendingRequests = new Map() // 存储进行中的请求
    this.maxConcurrentRequests = 6 // 最大并发请求数
    this.activeRequests = 0 // 当前活跃请求数
    this.maxRetries = 2 // 最大重试次数
    this.retryDelay = 1000 // 重试延迟（毫秒）
    
    // 初始化时从本地存储获取token
    this.initAccessToken()
  }

  /**
   * 初始化Access Token
   */
  initAccessToken() {
    try {
      const token = uni.getStorageSync(STORAGE_CONFIG.ACCESS_TOKEN_KEY)
      if (token) {
        // 检查token是否过期（1小时有效期）
        const tokenSaveTime = uni.getStorageSync(STORAGE_CONFIG.ACCESS_TOKEN_KEY + '_save_time');
        if (tokenSaveTime) {
          const currentTime = new Date().getTime();
          const oneHour = 60 * 60 * 1000; // 1小时的毫秒数
          
          // 如果token超过1小时，则清除
          if (currentTime - tokenSaveTime > oneHour) {
            uni.removeStorageSync(STORAGE_CONFIG.ACCESS_TOKEN_KEY);
            uni.removeStorageSync(STORAGE_CONFIG.ACCESS_TOKEN_KEY + '_save_time');
            console.log('Access Token已过期，已清除');
            this.ensureOpenId();
          }else{
            this.accessToken = token;
          }
        }else{
          this.ensureOpenId();
        }
      } else {
     
          this.ensureOpenId()
        
      }
    } catch (error) {
      console.error('获取Access Token失败:', error)
    }
  }

  /**
   * 设置Access Token
   * @param {string} token - Access Token
   */
  setAccessToken(token) {
    this.accessToken = token
    try {
      uni.setStorageSync(STORAGE_CONFIG.ACCESS_TOKEN_KEY, token)
      // 同时保存设置时间
      uni.setStorageSync(STORAGE_CONFIG.ACCESS_TOKEN_KEY + '_save_time', new Date().getTime())
    } catch (error) {
      console.error('保存Access Token失败:', error)
    }
  }

  /**
   * 获取Access Token
   * @returns {string} Access Token
   */
  getAccessToken() {
    return this.accessToken
  }

  /**
   * 请求拦截器 - 添加请求头
   * @param {Object} options - 请求配置
   * @returns {Object} 处理后的请求配置
   */
  requestInterceptor(options) {
    // 添加基础请求头
    options.header = {
      ...API_CONFIG.HEADERS,
      ...options.header
    }

    // 添加Authorization头
    if (this.accessToken) {
      options.header.Authorization = this.accessToken
    } else {
      const isGetOpenId = typeof options.url === 'string' && options.url.indexOf('mini_pcUser/getOpenId') !== -1
      if (!this.isEnsuringOpenId && !isGetOpenId) {
        this.ensureOpenId()
      }
    }

    // 处理URL
    if (!options.url.startsWith('http')) {
      options.url = this.baseURL + options.url
    }

    // 设置超时时间
    options.timeout = options.timeout || this.timeout

    // 开发环境日志
    if (ENV_CONFIG.isDev && ENV_CONFIG.enableLog) {
      console.log('请求拦截器:', options)
    }

    return options
  }

  /**
   * 响应拦截器 - 处理响应数据和解密
   * @param {Object} response - 响应数据
   * @returns {Object} 处理后的响应数据
   */
  responseInterceptor(response) {
    // 开发环境日志
    if (ENV_CONFIG.isDev && ENV_CONFIG.enableLog) {
      console.log('响应拦截器:', response)
    }

    // 检查响应状态
    if (response.statusCode !== 200) {
      throw new Error(`HTTP错误: ${response.statusCode}`)
    }

    let data = response.data

    // 检查登录状态
    if (data && typeof data === 'object' && data.head) {
      // 登录过期或令牌无效，跳转到登录页面
      if (data.head.respCode === '8888888' 
        // || data.head.respCode === '0000005'
      ) 
        {
        // 清除本地存储的token
        try {
          uni.removeStorageSync(STORAGE_CONFIG.ACCESS_TOKEN_KEY)
        } catch (error) {
          console.error('清除Access Token失败:', error)
        }

        // 延迟跳转到登录页面，确保在下次事件循环中执行
        setTimeout(() => {
          uni.redirectTo({
            url: '/pages/login/login'
          }).catch(() => {
            // 如果redirectTo失败，尝试switchTab或reLaunch
            uni.reLaunch({
              url: '/pages/login/login'
            });
          });
        }, 0);

        // 抛出错误
        throw new Error(data.head.respContent || '登录已过期')
      }
    }

    // 检查是否有加密的body字段需要解密
    if (data && typeof data === 'object' && data.body && typeof data.body === 'string') {
      try {
        const decryptedBody = aesCipher.aesDecryptString(data.body)
        
        // 尝试解析解密后的JSON
        try {
          data.body = JSON.parse(decryptedBody)
        } catch (parseError) {
          // 如果不是JSON格式，直接使用解密后的字符串
          data.body = decryptedBody
        }
        
        if (ENV_CONFIG.isDev && ENV_CONFIG.enableLog) {
          console.log('数据解密成功:', data)
        }
      } catch (decryptError) {
        console.error('数据解密失败:', decryptError)
        // 解密失败时保持原数据
      }
    }
    
    // 将HTTP图片地址转换为HTTPS
    data = convertHttpToHttps(data);

    return data
  }

  /**
   * 延迟函数
   * @param {number} ms - 延迟毫秒数
   * @returns {Promise} 延迟Promise
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * 生成请求唯一标识符（仅用于完全相同的请求防重）
   * @param {Object} options - 请求配置
   * @returns {string} 请求标识符
   */
  generateRequestKey(options) {
    // 简化防重逻辑，只对完全相同的请求（包括时间戳）进行防重
    const method = options.method || 'GET'
    const url = options.url
    const data = options.data || {}
    
    return `${method}_${url}_${JSON.stringify(data)}_${Date.now()}`
  }

  /**
   * 单次请求执行（不包含重试逻辑）
   * @param {Object} options - 请求配置
   * @returns {Promise} 请求Promise
   */
  executeRequest(options) {
    return new Promise((resolve, reject) => {
      // 增加活跃请求计数
      this.activeRequests++

      // 添加自定义超时处理
      const timeoutId = setTimeout(() => {
        this.activeRequests--
        const error = new Error(`请求超时: ${options.url}`)
        error.isTimeout = true
        reject(error)
      }, options.timeout || this.timeout)

      uni.request({
        ...options,
        success: (response) => {
          clearTimeout(timeoutId)
          this.activeRequests--
          try {
            // 如果设置了responseType为arraybuffer，直接返回ArrayBuffer数据
            if (options.responseType === 'arraybuffer') {
              resolve(response.data)
            } else {
              // 响应拦截
              const processedData = this.responseInterceptor(response)
              resolve(processedData)
            }
          } catch (error) {
            reject(error)
          }
        },
        fail: (error) => {
          clearTimeout(timeoutId)
          this.activeRequests--
          error.isNetworkError = true
          reject(error)
        }
      })
    })
  }

  /**
   * 带重试的请求方法
   * @param {Object} options - 请求配置
   * @param {number} retryCount - 当前重试次数
   * @returns {Promise} 请求Promise
   */
  async requestWithRetry(options, retryCount = 0) {
    try {
      return await this.executeRequest(options)
    } catch (error) {
      const shouldRetry = (error.isTimeout || error.isNetworkError) && retryCount < this.maxRetries
      
      if (shouldRetry) {
        console.warn(`请求失败，准备重试 (${retryCount + 1}/${this.maxRetries}):`, options.url, error.message)
        
        // 等待一段时间后重试
        await this.delay(this.retryDelay * (retryCount + 1)) // 递增延迟
        
        return this.requestWithRetry(options, retryCount + 1)
      } else {
        // 重试次数耗尽或不需要重试的错误
        if (retryCount > 0) {
          console.error(`请求最终失败，已重试 ${retryCount} 次:`, options.url, error)
        } else {
          console.error('请求失败:', options.url, error)
        }
        throw error
      }
    }
  }

  /**
   * 通用请求方法
   * @param {Object} options - 请求配置
   * @returns {Promise} 请求Promise
   */
  request(options) {
    // 请求拦截
    const processedOptions = this.requestInterceptor(options)
    
    // 暂时禁用防重机制，专注于解决并发请求问题
    // const requestKey = this.generateRequestKey(processedOptions)
    // if (this.pendingRequests.has(requestKey)) {
    //   return this.pendingRequests.get(requestKey)
    // }

    // 检查并发数限制
    if (this.activeRequests >= this.maxConcurrentRequests) {
      console.warn(`达到最大并发请求数限制 (${this.maxConcurrentRequests})，当前活跃请求: ${this.activeRequests}`)
    }

    // 使用带重试的请求方法
    return this.requestWithRetry(processedOptions)
  }

  /**
   * GET请求
   * @param {string} url - 请求URL
   * @param {Object} params - 请求参数
   * @param {Object} options - 其他配置
   * @returns {Promise} 请求Promise
   */
  get(url, params = {}, options = {}) {
    return this.request({
      url,
      method: 'GET',
      data: params,
      ...options
    })
  }

  /**
   * POST请求
   * @param {string} url - 请求URL
   * @param {Object} data - 请求数据
   * @param {Object} options - 其他配置
   * @returns {Promise} 请求Promise
   */
  post(url, data = {}, options = {}) {
    return this.request({
      url,
      method: 'POST',
      data,
      ...options
    })
  }

  /**
   * PUT请求
   * @param {string} url - 请求URL
   * @param {Object} data - 请求数据
   * @param {Object} options - 其他配置
   * @returns {Promise} 请求Promise
   */
  put(url, data = {}, options = {}) {
    return this.request({
      url,
      method: 'PUT',
      data,
      ...options
    })
  }

  /**
   * DELETE请求
   * @param {string} url - 请求URL
   * @param {Object} params - 请求参数
   * @param {Object} options - 其他配置
   * @returns {Promise} 请求Promise
   */
  delete(url, params = {}, options = {}) {
    return this.request({
      url,
      method: 'DELETE',
      data: params,
      ...options
    })
  }
}

HttpClient.prototype.ensureOpenId = function () {
  if (this.ensureOpenIdPromise) return this.ensureOpenIdPromise
  // 即使本地有存储的 openid，也要继续执行获取 access_token 的流程
  const stored = uni.getStorageSync('openid')
  if (stored) {
    this.openid = stored
    // 注意：这里不直接返回，而是继续执行获取 access_token 的流程
  }
  this.isEnsuringOpenId = true
  const getCode = () => new Promise((resolve, reject) => {
    if (typeof wx !== 'undefined' && wx.login) {
      wx.login({ success: res => res && res.code ? resolve(res.code) : reject(new Error('no code')), fail: reject })
    } else if (typeof uni !== 'undefined' && uni.login) {
      uni.login({ provider: 'weixin', success: res => res && res.code ? resolve(res.code) : reject(new Error('no code')), fail: reject })
    } else {
      reject(new Error('login api not available'))
    }
  })
  this.ensureOpenIdPromise = getCode()
    .then(code => {
      const encrypted = aesCipher.aesEncryptString(JSON.stringify({ code }))
      const formData = `data=${encodeURIComponent(encrypted)}`
      return this.post('appuser/mini_pcUser/getOpenId', formData, {
        header: { 'Content-Type': 'application/x-www-form-urlencoded', 'deviceType': '2' }
      })
    })
    .then(res => {
      let oid = ''
      const body = res && res.body
      if (typeof body === 'string') {
        oid = body
        this.openid = oid
        try { uni.setStorageSync('openid', oid) } catch (e) {}
      } else if (body && typeof body === 'object') {
        if (body.access_token) this.setAccessToken(body.access_token)
        oid = body.account || body.openid || body.openId || ''
        if (oid) {
          this.openid = oid
          try { uni.setStorageSync('openid', oid) } catch (e) {}
        }
        try {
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
          } catch (e) {}
        } catch (e) {}
      }
      return oid
    })
    .catch(() => '')
    .finally(() => {
      this.isEnsuringOpenId = false
      this.ensureOpenIdPromise = null
    })
  return this.ensureOpenIdPromise
}

// 创建HTTP客户端实例
const httpClient = new HttpClient()

export default httpClient