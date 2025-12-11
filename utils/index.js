/**
 * 工具函数集合
 */

import aesCipher from './aes.js'
import httpClient from './request.js'

/**
 * 将HTTP图片地址转换为HTTPS
 * @param {any} data - 需要处理的数据，可以是字符串、对象或数组
 * @returns {any} 处理后的数据
 */
export const convertHttpToHttps = (data) => {
  if (!data) return data;
  
  // 跳过二进制数据（如 ArrayBuffer/TypedArray），避免被当作对象遍历而破坏
  try {
    if (typeof ArrayBuffer !== 'undefined') {
      if (data instanceof ArrayBuffer) return data
      if (ArrayBuffer.isView && ArrayBuffer.isView(data)) return data
    }
  } catch (_) {}
  
  // 如果是字符串，直接处理
  if (typeof data === 'string') {
    // 检查是否包含http://开头的图片地址
    if (data.startsWith('http://')) {
      return data.replace('http://', 'https://');
    }
    // 处理逗号分隔的多个图片地址
    if (data.includes('http://') && data.includes(',')) {
      return data.split(',').map(url => 
        url.trim().startsWith('http://') ? url.trim().replace('http://', 'https://') : url.trim()
      ).join(',');
    }
    return data;
  }
  
  // 如果是数组，递归处理每个元素
  if (Array.isArray(data)) {
    return data.map(item => convertHttpToHttps(item));
  }
  
  // 如果是对象，递归处理每个属性值
  if (typeof data === 'object' && data !== null) {
    const result = {};
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        result[key] = convertHttpToHttps(data[key]);
      }
    }
    return result;
  }
  
  // 其他情况直接返回
  return data;
}

/**
 * 统一的消息提示
 * @param {string} title - 提示内容
 * @param {number} duration - 显示时长
 * @param {boolean} mask - 是否显示透明蒙层
 * @param {string} icon - 图标类型
 */
export const showToast = (title, duration = 1500, mask = false, icon = 'none') => {
  if (!title) return
  
  uni.showToast({
    title,
    duration,
    mask,
    icon
  })
}

/**
 * 统一的加载提示
 * @param {string} title - 加载提示文字
 * @param {boolean} mask - 是否显示透明蒙层
 */
export const showLoading = (title = '加载中...', mask = true) => {
  uni.showLoading({
    title,
    mask
  })
}

/**
 * 隐藏加载提示
 */
export const hideLoading = () => {
  uni.hideLoading()
}

/**
 * 统一的确认对话框
 * @param {string} content - 对话框内容
 * @param {string} title - 对话框标题
 * @returns {Promise<boolean>} 用户选择结果
 */
export const showConfirm = (content, title = '提示') => {
  return new Promise((resolve) => {
    uni.showModal({
      title,
      content,
      success: (res) => {
        resolve(res.confirm)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

/**
 * 获取当前页面栈中的上一个页面
 * @returns {Object} 上一个页面实例
 */
export const getPrePage = () => {
  const pages = getCurrentPages()
  const prePage = pages[pages.length - 2]
  
  // #ifdef H5
  return prePage
  // #endif
  
  return prePage ? prePage.$vm : null
}

/**
 * 页面跳转封装
 */
export const navigation = {
  /**
   * 保留当前页面，跳转到应用内的某个页面
   * @param {string} url - 页面路径
   * @param {Object} params - 页面参数
   */
  navigateTo(url, params = {}) {
    const query = Object.keys(params).map(key => `${key}=${encodeURIComponent(params[key])}`).join('&')
    const fullUrl = query ? `${url}?${query}` : url
    
    uni.navigateTo({
      url: fullUrl,
      fail: (err) => {
        console.error('页面跳转失败:', err)
        showToast('页面跳转失败')
      }
    })
  },

  /**
   * 关闭当前页面，跳转到应用内的某个页面
   * @param {string} url - 页面路径
   * @param {Object} params - 页面参数
   */
  redirectTo(url, params = {}) {
    const query = Object.keys(params).map(key => `${key}=${encodeURIComponent(params[key])}`).join('&')
    const fullUrl = query ? `${url}?${query}` : url
    
    uni.redirectTo({
      url: fullUrl,
      fail: (err) => {
        console.error('页面重定向失败:', err)
        showToast('页面跳转失败')
      }
    })
  },

  /**
   * 跳转到 tabBar 页面
   * @param {string} url - tabBar 页面路径
   */
  switchTab(url) {
    uni.switchTab({
      url,
      fail: (err) => {
        console.error('切换tabBar失败:', err)
        showToast('页面切换失败')
      }
    })
  },

  /**
   * 关闭当前页面，返回上一页面或多级页面
   * @param {number} delta - 返回的页面数
   */
  navigateBack(delta = 1) {
    uni.navigateBack({
      delta,
      fail: (err) => {
        console.error('页面返回失败:', err)
      }
    })
  }
}

/**
 * 存储工具
 */
export const storage = {
  /**
   * 同步设置存储
   * @param {string} key - 存储键
   * @param {any} data - 存储数据
   */
  setSync(key, data) {
    try {
      uni.setStorageSync(key, data)
    } catch (error) {
      console.error('存储数据失败:', error)
    }
  },

  /**
   * 同步获取存储
   * @param {string} key - 存储键
   * @returns {any} 存储数据
   */
  getSync(key) {
    try {
      return uni.getStorageSync(key)
    } catch (error) {
      console.error('获取存储数据失败:', error)
      return null
    }
  },

  /**
   * 异步设置存储
   * @param {string} key - 存储键
   * @param {any} data - 存储数据
   * @returns {Promise}
   */
  set(key, data) {
    return new Promise((resolve, reject) => {
      uni.setStorage({
        key,
        data,
        success: resolve,
        fail: reject
      })
    })
  },

  /**
   * 异步获取存储
   * @param {string} key - 存储键
   * @returns {Promise}
   */
  get(key) {
    return new Promise((resolve, reject) => {
      uni.getStorage({
        key,
        success: (res) => resolve(res.data),
        fail: reject
      })
    })
  },

  /**
   * 删除存储
   * @param {string} key - 存储键
   */
  remove(key) {
    uni.removeStorageSync(key)
  },

  /**
   * 清空所有存储
   */
  clear() {
    uni.clearStorageSync()
  }
}

// 导出加解密工具和HTTP客户端
export { aesCipher, httpClient }
