/**
 * 购物车相关接口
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
 * 判断/准备加入购物车（返回规格等信息）
 * @param {Object} data - { userId, sellerId, commodityId, ... }
 */
export async function judgeInsertShopCart(data = {}) {
  return encryptedPost('appuser/web_delivery/judgeInsertShopCart', data)
}

/**
 * 无规格：加入购物车（后端接口）
 * @param {{id:string,userId:string}} data
 */
export async function insertShopCart(data = {}) {
  return encryptedPost('appuser/web_delivery/insertShopCart', data)
}

/**
 * 有规格：加入/更新购物车（后端接口）
 * @param {{commoditySpecId:string, quantity:string|number, goodsParamJson:string, userId:string}} data
 */
export async function insertUpdateShoppingCart(data = {}) {
  return encryptedPost('appuser/storeLogic/insertUpdateShoppingCart', data)
}

/**
 * 查询购物车列表（后端接口）
 * @param {{userId:string}} data
 */
export async function selectShoppingCart(data = {}) {
  return encryptedPost('appuser/mini_order/selectShoppingCart', data)
}

/**
 * 删除购物车条目（后端接口）
 * @param {{id:string}} data
 */
export async function deleteShoppingCart(data = {}) {
  return encryptedPost('appuser/storeLogic/deleteShoppingCart', data)
}

/**
 * 购物车预订单接口
 * @param {Object} data - { jsonStr, userId }
 */
export async function preOrderByCart(data = {}) {
  return encryptedPost('appuser/order_api/preOrderByCart', data)
}

/**
 * 团购商品预下单接口
 * @param {Object} data - { specId, quantity, userId, goodsParamJson }
 */
export async function preOrderBySingle(data = {}) {
  return encryptedPost('appuser/mini_order/preOrderBySingle', data)
}

/**
 * 获取商品详情接口（团购商品用）
 * @param {Object} data - { commodityId, userId }
 */
export async function getCommodityDetails(data = {}) {
  return encryptedPost('appuser/mini_store/getCommodityDetails', data)
}

/**
 * 获取配送信息接口
 * @param {Object} data - { sellerUserId, userId }
 */
export async function getSendInfo(data = {}) {
  return encryptedPost('appuser/mini_order/getSendInfo', data)
}

/**
 * 获取距离信息接口
 * @param {Object} data - { addressId, sellerUserId, proOrderId }
 */
export async function getDistance(data = {}) {
  return encryptedPost('appuser/mini_order/getDistance', data)
}

export default {
  judgeInsertShopCart,
  insertShopCart,
  insertUpdateShoppingCart,
  selectShoppingCart,
  deleteShoppingCart,
  preOrderByCart,
  preOrderBySingle,
  getCommodityDetails,
  getSendInfo,
  getDistance
}
