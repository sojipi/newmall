/**
 * 商铺中心数据使用示例
 * 展示如何在页面中使用保存的商铺中心数据
 */

import { mapGetters, mapActions } from 'vuex'
import { storeApi } from '@/api/index.js'

/**
 * 在Vue组件中使用商铺中心数据的混入
 */
export const storeCenterMixin = {
  computed: {
    ...mapGetters([
      'storeCenterData',
      'productListByType',
      'advertiseImages',
      'storeAdverDesc',
      'isStoreCenterDataValid'
    ]),
    
    // 获取促销商品列表
    promotionProducts() {
      return this.productListByType('promotion')
    },
    
    // 获取推荐商品列表
    recommendedProducts() {
      return this.productListByType('recommended')
    },
    
    // 获取新品列表
    newProducts() {
      return this.productListByType('new')
    },
    
    // 获取店铺广告描述
    storeAdvertisement() {
      return this.storeAdverDesc
    },
    
    // 获取其他图片
    storeOtherImage() {
      return this.advertiseImages.otherImg
    }
  },
  
  methods: {
    ...mapActions([
      'updateStoreCenterData',
      'loadStoreCenterDataFromStorage'
    ]),
    
    /**
     * 加载商铺中心数据
     * @param {string} storeId - 店铺ID
     * @param {boolean} forceRefresh - 是否强制刷新
     */
    async loadStoreCenterData(storeId, forceRefresh = false) {
      try {
        // 如果数据有效且不需要强制刷新，使用缓存数据
        if (!forceRefresh && this.isStoreCenterDataValid) {
          console.log('使用缓存的商铺中心数据')
          return this.storeCenterData
        }
        
        // 从本地存储加载
        const localData = await this.loadStoreCenterDataFromStorage()
        if (!forceRefresh && localData && localData.infoList) {
          console.log('使用本地存储的商铺中心数据')
          return localData
        }
        
        // 调用API获取数据
        console.log('调用API获取商铺中心数据')
        const response = await storeApi.getStoreCenterInfo({
          storeId: storeId,
          userId: this.$store.state.userInfo?.id || ''
        })
        
        if (response && response.infoList) {
          // 更新Vuex状态
          await this.updateStoreCenterData({
            responseData: response,
            storeId: storeId
          })
          
          return this.storeCenterData
        } else {
          throw new Error('获取商铺中心数据失败')
        }
      } catch (error) {
        console.error('加载商铺中心数据失败:', error)
        
        // 如果API调用失败，尝试使用缓存数据
        if (this.isStoreCenterDataValid) {
          console.log('API调用失败，使用缓存数据')
          return this.storeCenterData
        }
        
        throw error
      }
    },
    
    /**
     * 格式化商品价格
     * @param {string} priceStr - 价格字符串
     * @returns {Object} 格式化后的价格信息
     */
    formatProductPrice(priceStr) {
      if (!priceStr) return { amount: 0, unit: '' }
      
      // 解析价格字符串，如 "¥12.5 /个"
      const match = priceStr.match(/¥([\d.]+)\s*\/\s*(.+)/)
      if (match) {
        return {
          amount: parseFloat(match[1]),
          unit: match[2],
          original: priceStr
        }
      }
      
      return { amount: 0, unit: '', original: priceStr }
    },
    
    /**
     * 检查商品是否已加入购物车
     * @param {Object} product - 商品对象
     * @returns {boolean} 是否已加入购物车
     */
    isProductInCart(product) {
      return product && product.hasShop === 1
    },
    
    /**
     * 处理商品点击事件
     * @param {Object} product - 商品对象
     */
    onProductClick(product) {
      if (!product || !product.id) return
      
      // 跳转到商品详情页
      uni.navigateTo({
        url: `/pages/detail/detail?id=${product.id}`
      })
    },
    
    /**
     * 处理加入购物车事件
     * @param {Object} product - 商品对象
     */
    async onAddToCart(product) {
      if (!product || !product.id) return
      
      try {
        // 这里可以调用加入购物车的API
        console.log('加入购物车:', product)
        
        // 更新本地状态
        if (product.hasShop !== undefined) {
          product.hasShop = 1
        }
        
        uni.showToast({
          title: '已加入购物车',
          icon: 'success'
        })
      } catch (error) {
        console.error('加入购物车失败:', error)
        uni.showToast({
          title: '加入购物车失败',
          icon: 'none'
        })
      }
    }
  }
}

/**
 * 使用示例 - 在Vue组件中
 */
export const componentExample = {
  // 在组件中混入
  mixins: [storeCenterMixin],
  
  data() {
    return {
      currentStoreId: '',
      isLoading: false
    }
  },
  
  async onLoad(options) {
    // 获取店铺ID
    this.currentStoreId = options.storeId || 'default_store_id'
    
    // 加载商铺中心数据
    await this.loadStoreData()
  },
  
  methods: {
    /**
     * 加载店铺数据
     */
    async loadStoreData() {
      this.isLoading = true
      
      try {
        await this.loadStoreCenterData(this.currentStoreId)
        
        // 数据加载完成后的处理
        this.onDataLoaded()
      } catch (error) {
        this.onDataLoadError(error)
      } finally {
        this.isLoading = false
      }
    },
    
    /**
     * 数据加载完成
     */
    onDataLoaded() {
      console.log('商铺数据加载完成')
      
      // 可以在这里进行数据处理和页面渲染
      console.log('促销商品:', this.promotionProducts)
      console.log('推荐商品:', this.recommendedProducts)
      console.log('店铺广告:', this.storeAdvertisement)
      
      // 设置页面标题等
      if (this.storeAdvertisement) {
        uni.setNavigationBarTitle({
          title: this.storeAdvertisement
        })
      }
    },
    
    /**
     * 数据加载失败处理
     */
    onDataLoadError(error) {
      console.error('数据加载失败:', error)
      
      uni.showToast({
        title: '数据加载失败',
        icon: 'none'
      })
    },
    
    /**
     * 刷新数据
     */
    async refreshData() {
      await this.loadStoreCenterData(this.currentStoreId, true)
    }
  }
}

/**
 * 页面使用示例
 */
export const pageExample = `
<template>
  <view class="store-center-page">
    <!-- 店铺广告描述 -->
    <view class="store-advertisement" v-if="storeAdvertisement">
      {{ storeAdvertisement }}
    </view>
    
    <!-- 其他图片展示 -->
    <image 
      v-if="storeOtherImage" 
      :src="storeOtherImage" 
      mode="aspectFit"
      class="store-other-image"
    ></image>
    
    <!-- 促销商品列表 -->
    <view class="product-section" v-if="promotionProducts.length > 0">
      <view class="section-title">促销商品</view>
      <view class="product-list">
        <view 
          v-for="product in promotionProducts" 
          :key="product.id"
          class="product-item"
          @click="onProductClick(product)"
        >
          <image :src="product.fileUrl" mode="aspectFill" class="product-image"></image>
          <view class="product-info">
            <text class="product-name">{{ product.commodityName }}</text>
            <text class="product-price">{{ product.price }}</text>
            <button 
              v-if="!isProductInCart(product)"
              @click.stop="onAddToCart(product)"
              class="add-to-cart-btn"
            >
              加入购物车
            </button>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 推荐商品列表 -->
    <view class="product-section" v-if="recommendedProducts.length > 0">
      <view class="section-title">推荐商品</view>
      <view class="product-list">
        <view 
          v-for="product in recommendedProducts" 
          :key="product.id"
          class="product-item"
          @click="onProductClick(product)"
        >
          <image :src="product.fileUrl" mode="aspectFill" class="product-image"></image>
          <view class="product-info">
            <text class="product-name">{{ product.commodityName }}</text>
            <text class="product-price">{{ product.price }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 加载状态 -->
    <view v-if="isLoading" class="loading-container">
      <text>加载中...</text>
    </view>
  </view>
</template>

<script>
import { storeCenterMixin } from '@/store/storeCenterUsage.js'

export default {
  mixins: [storeCenterMixin],
  data() {
    return {
      currentStoreId: '',
      isLoading: false
    }
  },
  
  async onLoad(options) {
    this.currentStoreId = options.storeId || 'default_store_id'
    await this.loadStoreData()
  },
  
  methods: {
    async loadStoreData() {
      this.isLoading = true
      try {
        await this.loadStoreCenterData(this.currentStoreId)
        this.onDataLoaded()
      } catch (error) {
        this.onDataLoadError(error)
      } finally {
        this.isLoading = false
      }
    },
    
    onDataLoaded() {
      console.log('商铺数据加载完成')
    },
    
    onDataLoadError(error) {
      console.error('数据加载失败:', error)
      uni.showToast({
        title: '数据加载失败',
        icon: 'none'
      })
    }
  }
}
</script>

<style>
.store-center-page {
  padding: 20rpx;
}

.store-advertisement {
  background: #f8f9fa;
  padding: 20rpx;
  border-radius: 8rpx;
  margin-bottom: 20rpx;
  text-align: center;
  color: #333;
  font-size: 28rpx;
}

.store-other-image {
  width: 100%;
  height: 300rpx;
  border-radius: 8rpx;
  margin-bottom: 20rpx;
}

.product-section {
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  color: #333;
}

.product-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.product-item {
  width: calc(50% - 10rpx);
  background: white;
  border-radius: 8rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.1);
}

.product-image {
  width: 100%;
  height: 200rpx;
}

.product-info {
  padding: 16rpx;
}

.product-name {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  display: block;
  font-size: 32rpx;
  color: #ff6b35;
  font-weight: bold;
  margin-bottom: 12rpx;
}

.add-to-cart-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 8rpx 16rpx;
  border-radius: 4rpx;
  font-size: 24rpx;
}

.loading-container {
  text-align: center;
  padding: 40rpx;
  color: #666;
}
</style>
`