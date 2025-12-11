<template>
  <view class="address-select-page">
   
    
    <!-- 地图容器 -->
    <view class="map-container">
      <map
        class="map"
        id="map"
        :longitude="longitude"
        :latitude="latitude"
        scale="16"
        show-location
        @regionchange="onRegionChange"
        @tap="onMapTap"
      ></map>
      
      <!-- 地图中心点标记 -->
      <view class="map-center-marker">
        <image class="marker-icon" src="/static/icons/location-marker.svg" mode="aspectFit"></image>
      </view>
      
      <!-- 当前位置按钮 -->
      <view class="location-btn" @click="getCurrentLocation">
        <image class="location-icon" src="/static/icons/location-target.svg" mode="aspectFit"></image>
      </view>
      
      <!-- 地址信息展示 -->
      <view class="address-box" v-if="currentAddress">
        <text class="address-text">{{ currentAddress }}</text>
      </view>
    </view>
    
    <!-- 地址信息卡片 -->
    <view class="address-card">
      <!-- 搜索框 -->
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input 
          class="search-input" 
          placeholder="搜索地址、写字楼等"
          v-model="searchKeyword"
          @input="onSearchInput"
          @confirm="searchAddress"
        />
      </view>
      
      <!-- 当前选中地址详情 -->
      <view class="selected-address" v-if="selectedAddress">
        <view class="address-title">{{ selectedAddress.name || '当前位置' }}</view>
        <view class="address-detail">{{ selectedAddress.address }}</view>
      </view>
      
      <!-- 地址表单 -->
      <view class="address-form">
        <view class="form-item">
          <text class="form-label">门牌号</text>
          <input 
            class="form-input" 
            placeholder="请输入门牌号"
            v-model="formData.houseNumber"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">收货人姓名</text>
          <input 
            class="form-input" 
            placeholder="请输入收货人姓名"
            v-model="formData.receiverName"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">手机号码</text>
          <input 
            class="form-input" 
            placeholder="请输入手机号码"
            type="number"
            v-model="formData.phone"
          />
        </view>
        
        <!-- 设为默认地址 -->
        <view class="form-item checkbox-item">
          <text class="form-label">设为默认地址</text>
          <switch 
            :checked="formData.isDefault" 
            @change="onDefaultChange"
            color="#ff4757"
          />
        </view>
      </view>
      
      <!-- 保存按钮 -->
      <view class="save-btn" @click="saveAddress">
        <text class="save-btn-text">保存</text>
      </view>
    </view>
    
    <!-- 搜索结果列表 -->
    <view class="search-results" v-if="searchResults.length > 0">
      <view 
        class="search-item" 
        v-for="(item, index) in searchResults" 
        :key="index"
        @click="selectSearchResult(item)"
      >
        <view class="search-item-name">{{ item.name }}</view>
        <view class="search-item-address">{{ item.address }}</view>
      </view>
    </view>
    
    <!-- 加载提示 -->
    <view class="loading-mask" v-if="loading">
      <view class="loading-content">
        <text class="loading-text">加载中...</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'AddressSelect',
  data() {
    return {
      pageType: 'add', // add: 新增, edit: 编辑
      pageTitle: '新增收货地址',
      editAddressData: null, // 编辑的地址数据
      myAmapFun: null,
      loading: false,
      searchKeyword: '',
      searchResults: [],
      selectedAddress: null,
      currentAddress: '',
      formData: {
        houseNumber: '',
        receiverName: '',
        phone: '',
        isDefault: false
      },
      // 地图相关数据
      longitude: 116.397428,
      latitude: 39.90923,
      markers: []
    }
  },
  
  onLoad(option) {
    // 处理页面参数
    if (option.type) {
      this.pageType = option.type
      this.pageTitle = option.type === 'edit' ? '编辑收货地址' : '新增收货地址'
    }

    // 如果是编辑模式，解析地址数据
    if (option.type === 'edit' && option.data) {
      try {
        this.editAddressData = JSON.parse(decodeURIComponent(option.data))
        console.log('编辑地址数据:', this.editAddressData)

        // 填充表单数据
        this.formData = {
          houseNumber: this.editAddressData.houseNumber || '',
          receiverName: this.editAddressData.consignee || '',
          phone: this.editAddressData.contactNumber || '',
          isDefault: this.editAddressData.isDefault === '1'
        }

        // 设置地图位置
        if (this.editAddressData.latitude && this.editAddressData.longitude) {
          this.latitude = parseFloat(this.editAddressData.latitude)
          this.longitude = parseFloat(this.editAddressData.longitude)
        }

        // 设置选中地址信息
        this.selectedAddress = {
          name: this.editAddressData.detailedAddress || '当前位置',
          address: `${this.editAddressData.provinceName || ''}${this.editAddressData.cityName || ''}${this.editAddressData.districtName || ''}${this.editAddressData.detailedAddress || ''}`,
          location: {
            longitude: this.longitude,
            latitude: this.latitude
          },
          province: this.editAddressData.provinceName,
          city: this.editAddressData.cityName,
          district: this.editAddressData.districtName
        }

        this.currentAddress = `${this.editAddressData.provinceName || ''}${this.editAddressData.cityName || ''}${this.editAddressData.districtName || ''}`

      } catch (error) {
        console.error('解析地址数据失败:', error)
        uni.showToast({
          title: '地址数据解析失败',
          icon: 'none'
        })
      }
    }

    this.initAMap()

    // 如果是新增模式，获取当前位置
    if (this.pageType === 'add') {
      this.getCurrentLocation()
    } else if (this.editAddressData && this.editAddressData.latitude && this.editAddressData.longitude) {
      // 如果是编辑模式且有坐标，加载该位置的地址信息
      this.loadRegeoData(this.latitude, this.longitude)
    }
  },
  
  methods: {
    /**
     * 初始化高德地图
     */
    initAMap() {
      try {
        const amapFile = require('../../static/lib/amap-wx.130.js')
        this.myAmapFun = new amapFile.AMapWX({ 
          key: '4169db34baa9ea07b74104c4e2a4faca' // 请替换为您的高德地图微信小程序Key
        })
      } catch (error) {
        console.error('高德地图初始化失败:', error)
        uni.showToast({
          title: '地图初始化失败',
          icon: 'none'
        })
      }
    },
    
    /**
     * 获取当前位置
     */
    getCurrentLocation() {
      this.loading = true
      
    //   // #ifdef MP-WEIXIN
      wx.getLocation({
        type: 'gcj02',
        success: (res) => {
          this.longitude = res.longitude
          this.latitude = res.latitude
          console.log("latitude:", this.latitude, " longitude:", this.longitude)
          
          // 调用高德逆地理编码
          this.loadRegeoData(res.latitude, res.longitude)
          this.loading = false
        },
        fail: (err) => {
          this.handleLocationError(err)
          this.loading = false
        }
      })
    //   // #endif
      
    //   uni.getLocation({
    //     type: 'gcj02',
    //     success: (res) => {
    //       this.longitude = res.longitude
    //       this.latitude = res.latitude
    //       console.log("latitude:", this.latitude, " longitude:", this.longitude)
          
    //       // 调用高德逆地理编码
    //       this.loadRegeoData(res.latitude, res.longitude)
    //       this.loading = false
    //     },
    //     fail: (err) => {
    //       this.handleLocationError(err)
    //       this.loading = false
    //     }
    //   })
    },
    
    /**
     * 高德逆地理编码方法
     */
    loadRegeoData(lat, lng) {
      if (!this.myAmapFun) {
        console.error('高德地图未初始化')
        return
      }
      
      this.myAmapFun.getRegeo({
        location: `${lng},${lat}`, // 经度在前！高德API要求格式
        success: (data) => {
          console.log('逆地理编码成功:', data)
          // 处理逆向地理编码结果
          if (data[0] && data[0].regeocodeData) {
            const regeocodeData = data[0].regeocodeData
            const addressComponent = regeocodeData.addressComponent
            
            // 组合地址信息
            this.currentAddress = [
              addressComponent.province,
              addressComponent.city,
              addressComponent.district,
              addressComponent.township
            ].filter(item => item).join('')
            
            // 设置选中地址信息
            this.selectedAddress = {
              name: regeocodeData.pois && regeocodeData.pois.length > 0 
                ? regeocodeData.pois[0].name 
                : addressComponent.building || '当前位置',
              address: regeocodeData.formatted_address,
              location: {
                longitude: lng,
                latitude: lat
              },
              adcode: addressComponent.adcode,
              province: addressComponent.province,
              city: addressComponent.city,
              district: addressComponent.district,
              township: addressComponent.township
            }
            
            console.log('当前地址:', this.currentAddress)
            console.log('选中地址:', this.selectedAddress)
          }
        },
        fail: (err) => {
          console.error('逆地理编码失败:', err)
          uni.showToast({ 
            title: '获取地址信息失败', 
            icon: 'none' 
          })
        }
      })
    },
    
    /**
     * 地图区域变化事件
     */
    onRegionChange(e) {
      if (e.type === 'end') {
        // 获取地图中心点坐标
        const mapContext = uni.createMapContext('map', this)
        mapContext.getCenterLocation({
          success: (res) => {
            this.longitude = res.longitude
            this.latitude = res.latitude
            this.loadRegeoData(res.latitude, res.longitude)
          }
        })
      }
    },
    
    /**
     * 地图点击事件
     */
    onMapTap(e) {
      this.longitude = e.detail.longitude
      this.latitude = e.detail.latitude
      this.loadRegeoData(e.detail.latitude, e.detail.longitude)
    },
    
    /**
     * 搜索输入事件
     */
    onSearchInput() {
      if (this.searchKeyword.trim()) {
        this.searchAddress()
      } else {
        this.searchResults = []
      }
    },
    
    /**
     * 搜索地址
     */
    searchAddress() {
      if (!this.myAmapFun || !this.searchKeyword.trim()) return
      
      this.myAmapFun.getPoiAround({
        querykeywords: this.searchKeyword,
        location: `${this.longitude},${this.latitude}`,
        success: (data) => {
          console.log('搜索结果:', data)
          if (data && data.poisData) {
            this.searchResults = data.poisData.map(poi => ({
              name: poi.name,
              address: poi.address + poi.name,
              location: {
                longitude: parseFloat(poi.location.split(',')[0]),
                latitude: parseFloat(poi.location.split(',')[1])
              },
              adcode: poi.adcode,
              province: poi.pname,
              city: poi.cityname,
              district: poi.adname
            }))
          } else {
            this.searchResults = []
          }
        },
        fail: (error) => {
          console.error('搜索失败:', error)
          this.searchResults = []
        }
      })
    },
    
    /**
     * 选择搜索结果
     */
    selectSearchResult(item) {
      this.selectedAddress = item
      this.searchResults = []
      this.searchKeyword = ''
      
      // 移动地图到选中位置
      this.longitude = item.location.longitude
      this.latitude = item.location.latitude
      
      // 更新当前地址显示
      this.currentAddress = item.address
    },
    
    /**
     * 错误处理函数
     */
    handleLocationError(err) {
      console.error('定位错误:', err)
      const errMsg = {
        1: '位置服务不可用',
        2: '位置获取失败',
        3: '定位超时'
      }[err.errCode] || '未知错误'
      
      uni.showModal({
        title: '定位失败',
        content: errMsg,
        success: (res) => {
          if (res.confirm) {
            // 用户确认后跳转设置页
            uni.openSetting()
          }
        }
      })
    },
    
    /**
     * 默认地址开关变化
     */
    onDefaultChange(e) {
      this.formData.isDefault = e.detail.value
    },
    
    /**
     * 保存地址
     */
    async saveAddress() {
      // 验证表单
      if (!this.selectedAddress) {
        uni.showToast({
          title: '请选择地址',
          icon: 'none'
        })
        return
      }

      if (!this.formData.receiverName.trim()) {
        uni.showToast({
          title: '请输入收货人姓名',
          icon: 'none'
        })
        return
      }

      if (!this.formData.phone.trim()) {
        uni.showToast({
          title: '请输入手机号码',
          icon: 'none'
        })
        return
      }

      // 验证手机号格式
      const phoneReg = /^1[3-9]\d{9}$/
      if (!phoneReg.test(this.formData.phone)) {
        uni.showToast({
          title: '手机号格式不正确',
          icon: 'none'
        })
        return
      }

      try {
        this.loading = true

        // 获取用户ID
        const userId = this.$utils.storage.getSync('userId')
        if (!userId) {
          this.$utils.showToast('请先登录')
          setTimeout(() => {
            uni.navigateTo({
              url: '/pages/login/login'
            })
          }, 1500)
          return
        }

        // 构造地址数据
        const addressData = {
          userId: userId,
          consignee: this.formData.receiverName,
          contactNumber: this.formData.phone,
          provinceName: this.selectedAddress.province || '',
          cityName: this.selectedAddress.city || '',
          districtName: this.selectedAddress.district || '',
          detailedAddress: this.selectedAddress.address || '',
          houseNumber: this.formData.houseNumber || '',
          latitude: this.latitude.toString(),
          longitude: this.longitude.toString(),
          isDefault: this.formData.isDefault ? '1' : '0'
        }

        let result

        if (this.pageType === 'edit' && this.editAddressData && this.editAddressData.id) {
          // 编辑模式：调用更新接口
          addressData.id = this.editAddressData.id
          result = await this.$http.user.updateAddress(addressData)
          console.log('更新地址响应:', result)
        } else {
          // 新增模式：调用新增接口
          result = await this.$http.user.addAddress(addressData)
          console.log('新增地址响应:', result)
        }

        if (result && result.head && result.head.respCode === '0000000') {
          this.$utils.showToast('保存成功', 1500, false, 'success')

          // 返回上一页并刷新列表
          setTimeout(() => {
            uni.navigateBack({
              success: () => {
                // 触发上一页刷新
                const pages = getCurrentPages()
                if (pages.length >= 2) {
                  const prevPage = pages[pages.length - 2]
                  if (prevPage && prevPage.loadAddressList) {
                    prevPage.loadAddressList()
                  }
                }
              }
            })
          }, 1500)
        } else {
          const errorMsg = (result && result.head && result.head.respContent) || '保存失败'
          this.$utils.showToast(errorMsg)
        }
      } catch (error) {
        console.error('保存地址失败:', error)
        this.$utils.showToast('保存失败，请稍后重试')
      } finally {
        this.loading = false
      }
    },

    /**
     * 返回上一页
     */
    goBack() {
      uni.navigateBack()
    },
    
    /**
     * 显示帮助信息
     */
    showHelp() {
      uni.showModal({
        title: '使用帮助',
        content: '拖动地图选择地址位置，或使用搜索功能查找具体地点',
        showCancel: false
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.address-select-page {
  width: 100%;
  height: 100vh;
  background-color: #fff;
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
  .nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 30rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.nav-left, .nav-right {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-icon {
  font-size: 36rpx;
  color: #666;
}

.nav-title {
  font-size: 36rpx;
  font-weight: 500;
  color: #333;
}

.map-container {
  flex: 1;
  width: 100%;
  position: relative;
  overflow: hidden;
}

.map {
  width: 100%;
  height: 100%;
}

.map-center-marker {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 56rpx;
  height: 62rpx;
  margin-left: -28rpx;
  margin-top: -62rpx;
  z-index: 100;
  pointer-events: none;
}

.marker-icon {
  width: 100%;
  height: 100%;
}

.location-btn {
  position: absolute;
  right: 24rpx;
  bottom: 24rpx;
  width: 88rpx;
  height: 88rpx;
  background: #FFF;
  border-radius: 16rpx;
  border: 2rpx solid #DADADA;
  box-shadow: 0 0 20rpx 0 rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.location-icon {
  width: 48rpx;
  height: 48rpx;
}

.address-card {
  width: 100%;
  background-color: #fff;
  padding: 32rpx;
  flex-shrink: 0;
  max-height: 55vh;
  overflow-y: auto;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.search-box {
  display: flex;
  align-items: center;
  background-color: #F5F5F5;
  border-radius: 8rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 24rpx;
}

.search-icon {
  font-size: 32rpx;
  color: #999;
  margin-right: 12rpx;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
  background: transparent;
}

.selected-address {
  margin-bottom: 24rpx;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid #F0F0F0;
}

.address-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.address-detail {
  font-size: 24rpx;
  color: #666;
  line-height: 1.5;
}

.address-form {
  margin-bottom: 32rpx;
}

.form-item {
  display: flex;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #F0F0F0;

  &:last-child {
    border-bottom: none;
  }
}

.checkbox-item {
  justify-content: space-between;
}

.form-label {
  min-width: 160rpx;
  font-size: 28rpx;
  color: #333;

  &::before {
    content: '*';
    color: #FF5722;
    margin-right: 4rpx;
  }
}

.checkbox-item .form-label::before {
  content: '';
}

.form-input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
  text-align: right;

  &::placeholder {
    color: #BDBDBD;
  }
}

.save-btn {
  background: #FF5722;
  border-radius: 8rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 32rpx;
}

.save-btn-text {
  color: #fff;
  font-size: 32rpx;
  font-weight: 500;
}

.search-results {
  position: absolute;
  top: 120rpx;
  left: 32rpx;
  right: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
  z-index: 1000;
  max-height: 400rpx;
  overflow-y: auto;
}

.search-item {
  padding: 24rpx;
  border-bottom: 1rpx solid #F0F0F0;

  &:last-child {
    border-bottom: none;
  }
}

.search-item-name {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.search-item-address {
  font-size: 24rpx;
  color: #999;
}

.loading-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-content {
  background-color: #fff;
  padding: 48rpx;
  border-radius: 12rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #333;
}
</style>