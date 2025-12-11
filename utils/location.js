/**
 * 定位工具类
 * 封装微信小程序定位权限申请和位置获取
 */

class LocationUtils {
  
  /**
   * 申请定位权限并获取位置
   * @param {Object} options 配置选项
   * @param {Boolean} options.showLoading 是否显示加载提示
   * @param {Boolean} options.saveToStorage 是否保存到本地存储
   * @param {Function} options.onSuccess 成功回调
   * @param {Function} options.onFail 失败回调
   * @returns {Promise}
   */
  static async requestLocationAndGet(options = {}) {
    const {
      showLoading = true,
      saveToStorage = true,
      onSuccess,
      onFail
    } = options;
    
    try {
      // 检查定位权限（非微信环境跳过权限检查）
      // #ifdef MP-WEIXIN
      const authResult = await this.checkLocationAuth();
      if (!authResult) {
        const error = new Error('用户拒绝定位权限');
        if (onFail) onFail(error);
        throw error;
      }
      // #endif
      
      // 获取定位信息
      const location = await this.getCurrentLocation(showLoading);
      
      // 保存到本地存储
      if (saveToStorage) {
        this.saveLocationToStorage(location);
      }
      
      if (onSuccess) onSuccess(location);
      return location;
      
    } catch (error) {
      console.error('定位获取失败:', error);
      if (onFail) onFail(error);
      throw error;
    }
  }
  
  /**
   * 检查定位权限
   * @returns {Promise<Boolean>}
   */
  static checkLocationAuth() {
    // 非微信环境默认返回true
    // #ifndef MP-WEIXIN
    return Promise.resolve(true);
    // #endif
    
    return new Promise((resolve) => {
      uni.getSetting({
        success: (res) => {
          if (res.authSetting['scope.userLocation'] !== undefined) {
            // 已经询问过用户权限
            if (res.authSetting['scope.userLocation']) {
              resolve(true);
            } else {
              // 用户拒绝过，需要引导用户手动开启
              this.showAuthModal().then(resolve);
            }
          } else {
            // 第一次申请权限
            uni.authorize({
              scope: 'scope.userLocation',
              success: () => resolve(true),
              fail: () => resolve(false)
            });
          }
        },
        fail: () => resolve(false)
      });
    });
  }
  
  /**
   * 显示权限申请模态框
   * @returns {Promise<Boolean>}
   */
  static showAuthModal() {
    // 非微信环境默认返回true
    // #ifndef MP-WEIXIN
    return Promise.resolve(true);
    // #endif
    
    return new Promise((resolve) => {
      uni.showModal({
        title: '定位权限',
        content: '需要定位权限来为您提供服务，请在设置中开启定位权限',
        confirmText: '去设置',
        success: (modalRes) => {
          if (modalRes.confirm) {
            uni.openSetting({
              success: (settingRes) => {
                resolve(!!settingRes.authSetting['scope.userLocation']);
              },
              fail: () => resolve(false)
            });
          } else {
            resolve(false);
          }
        }
      });
    });
  }
  
  /**
   * 获取当前位置
   * @param {Boolean} showLoading 是否显示加载提示
   * @returns {Promise}
   */
  static getCurrentLocation(showLoading = true) {
    // 非微信环境尝试使用浏览器定位API
    // #ifndef MP-WEIXIN
    return new Promise((resolve, reject) => {
      if (navigator.geolocation) {
        if (showLoading) {
          uni.showLoading({
            title: '获取位置中...'
          });
        }
        
        navigator.geolocation.getCurrentPosition(
          (position) => {
            if (showLoading) {
              uni.hideLoading();
            }
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy || 65,
              timestamp: Date.now()
            });
          },
          (error) => {
            if (showLoading) {
              uni.hideLoading();
            }
            console.warn('浏览器定位失败，使用默认位置:', error);
            // 浏览器定位失败时使用默认位置
            resolve({
              latitude: 39.90923,  // 北京天安门坐标
              longitude: 116.397428,
              accuracy: 65,
              timestamp: Date.now()
            });
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000
          }
        );
      } else {
        if (showLoading) {
          uni.hideLoading();
        }
        // 不支持定位时使用默认位置
        resolve({
          latitude: 39.90923,  // 北京天安门坐标
          longitude: 116.397428,
          accuracy: 65,
          timestamp: Date.now()
        });
      }
    });
    // #endif
    
    return new Promise((resolve, reject) => {
      if (showLoading) {
        uni.showLoading({
          title: '获取位置中...'
        });
      }
      
      uni.getLocation({
        type: 'wgs84', // 使用高德坐标系
        success: (res) => {
          if (showLoading) {
            uni.hideLoading();
          }
          resolve({
            latitude: res.latitude,
            longitude: res.longitude,
            accuracy: res.accuracy,
            timestamp: Date.now()
          });
        },
        fail: (err) => {
          if (showLoading) {
            uni.hideLoading();
          }
          reject(new Error(`定位失败: ${err.errMsg || '未知错误'}`));
        }
      });
    });
  }
  

  
  /**
   * 保存位置信息到本地存储
   * @param {Object} locationData 位置数据
   */
  static saveLocationToStorage(locationData) {
    try {
      uni.setStorageSync('userLocation', locationData);
    } catch (error) {
      console.error('保存位置信息失败:', error);
    }
  }
  
  /**
   * 从本地存储获取位置信息
   * @returns {Object|null}
   */
  static getLocationFromStorage() {
    try {
      return uni.getStorageSync('userLocation') || null;
    } catch (error) {
      console.error('获取本地位置信息失败:', error);
      return null;
    }
  }
  
  /**
   * 检查位置信息是否过期
   * @param {Object} locationData 位置数据
   * @param {Number} expireTime 过期时间（毫秒），默认30分钟
   * @returns {Boolean}
   */
  static isLocationExpired(locationData, expireTime = 30 * 60 * 1000) {
    if (!locationData || !locationData.timestamp) {
      return true;
    }
    return Date.now() - locationData.timestamp > expireTime;
  }
  
  /**
   * 获取位置信息（优先使用缓存）
   * @param {Object} options 配置选项
   * @param {Boolean} options.useCache 是否使用缓存
   * @param {Number} options.cacheExpire 缓存过期时间（毫秒）
   * @returns {Promise}
   */
  static async getLocation(options = {}) {
    const {
      useCache = true,
      cacheExpire = 30 * 60 * 1000 // 30分钟
    } = options;
    
    // 尝试使用缓存
    if (useCache) {
      const cachedLocation = this.getLocationFromStorage();
      if (cachedLocation && !this.isLocationExpired(cachedLocation, cacheExpire)) {
        return cachedLocation;
      }
    }
    
    // 重新获取位置
    return await this.requestLocationAndGet(options);
  }
  
  /**
   * 显示位置权限被拒绝的提示并退出
   * @param {String} message 提示消息
   */
  static showLocationDeniedAndExit(message = '需要获取您的位置信息来为您提供更好的服务，请允许定位权限') {
    // 非微信环境不执行退出操作
    // #ifndef MP-WEIXIN
    console.log('非微信环境，不执行退出操作');
    return;
    // #endif
    
    uni.showModal({
      title: '提示',
      content: message,
      showCancel: false,
      success: () => {
        uni.navigateBack({
          fail: () => {
            // 如果无法返回，则跳转到首页
            uni.switchTab({
              url: '/pages/index/index'
            });
          }
        });
      }
    });
  }
  
  /**
   * 计算两点间距离（米）
   * @param {Number} lat1 纬度1
   * @param {Number} lng1 经度1
   * @param {Number} lat2 纬度2
   * @param {Number} lng2 经度2
   * @returns {Number} 距离（米）
   */
  static calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371000; // 地球半径（米）
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

export default LocationUtils;