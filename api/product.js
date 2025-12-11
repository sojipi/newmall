/**
 * 商品相关接口
 */

import httpClient from '../utils/request.js'
import { aesCipher } from '../utils/index.js'

// 加密并以表单提交
async function encryptedPost(url, data = {}, options = {}) {
  try {
    const encryptedData = aesCipher.aesEncryptString(JSON.stringify(data))
    const formData = `data=${encodeURIComponent(encryptedData)}`
    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
      'deviceType': '2',
      ...options.header
    }
    const result = await httpClient.post(url, formData, { header: headers, ...options })
    return result
  } catch (error) {
    console.error(`[请求失败] ${url}:`, error)
    throw error
  }
}

/**
 * 获取商品详情
 * @param {Object} data - { id, userId }
 */
export async function getCommodityDetails(data = {}) {
  return encryptedPost('appuser/mini_store/getCommodityDetails', data)
}

/**
 * 获取商品列表
 * @param {Object} data - { pageNum, pageSize, ... }
 */
export async function getCommodityList(data = {}) {
  return encryptedPost('appuser/layout_api/getCommodityList', data)
}

/**
 * 收藏/取消收藏商品
 * @param {Object} data - { commodityId, userId, type }
 */
export async function toggleFavorite(data = {}) {
  return encryptedPost('appuser/layout_api/toggleFavorite', data)
}

export default { getCommodityDetails, getCommodityList, toggleFavorite }