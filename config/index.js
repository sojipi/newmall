/**
 * 项目配置文件
 */

// 接口基础配置
export const API_CONFIG = {
  // 基础URL
  BASE_URL: 'https://www.mdcwin.com/api/',
  // 测试接口URL
  TEST_BASE_URL: ' https://www.mdcwin.com/dev-api/',
  
  // 当前使用的接口URL，可选 'production' 或 'test'
  CURRENT_ENV: 'test', // 或 'test'
  
  // 获取当前实际使用的BASE_URL
  getActualBaseUrl() {
    return this.CURRENT_ENV === 'test' ? this.TEST_BASE_URL : this.BASE_URL;
  },
  
  // 请求超时时间（8秒，缩短超时时间以便更快触发重试）
  TIMEOUT: 1000,
  
  // 设备类型
  DEVICE_TYPE: '2',
  
  // 请求头配置
  HEADERS: {
    'Content-Type': 'application/json',
    'deviceType': '2'
  }
}

// 存储配置
export const STORAGE_CONFIG = {
  // Access Token存储键
  ACCESS_TOKEN_KEY: 'access_token'
}

// 环境配置
export const ENV_CONFIG = {
  // 是否开发环境
  isDev: process.env.NODE_ENV === 'development',
  
  // 是否启用日志
  enableLog: true
}