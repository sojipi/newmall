<template>
  <view class="address-demo">
    <view class="demo-header">
      <text class="demo-title">地址管理演示</text>
    </view>
    
    <!-- 添加地址按钮 -->
    <view class="add-address-btn" @click="addAddress">
      <text class="btn-text">+ 添加收货地址</text>
    </view>
    
    <!-- 地址列表 -->
    <view class="address-list" v-if="addressList.length > 0">
      <view class="list-title">我的收货地址</view>
      <view 
        class="address-item" 
        v-for="(item, index) in addressList" 
        :key="index"
      >
        <view class="address-info">
          <view class="address-header">
            <text class="receiver-name">{{ item.receiverName }}</text>
            <text class="receiver-phone">{{ item.phone }}</text>
            <view class="default-tag" v-if="item.isDefault">默认</view>
          </view>
          <view class="address-detail">
            {{ item.fullAddress }}
          </view>
        </view>
        <view class="address-actions">
          <text class="action-btn edit-btn" @click="editAddress(item, index)">编辑</text>
          <text class="action-btn delete-btn" @click="deleteAddress(index)">删除</text>
        </view>
      </view>
    </view>
    
    <!-- 空状态 -->
    <view class="empty-state" v-else>
      <image src="/static/emptyCart.jpg" class="empty-image"></image>
      <text class="empty-text">暂无收货地址</text>
      <text class="empty-tip">点击上方按钮添加地址</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'AddressDemo',
  data() {
    return {
      addressList: []
    }
  },
  
  onShow() {
    this.loadAddressList()
  },
  
  methods: {
    /**
     * 加载地址列表
     */
    loadAddressList() {
      try {
        const addresses = uni.getStorageSync('userAddresses') || []
        this.addressList = addresses
      } catch (error) {
        console.error('加载地址列表失败:', error)
        this.addressList = []
      }
    },
    
    /**
     * 添加地址
     */
    addAddress() {
      uni.navigateTo({
        url: '/pages/address/addressSelect'
      })
    },
    
    /**
     * 编辑地址
     */
    editAddress(address, index) {
      // 这里可以传递地址数据到编辑页面
      uni.showToast({
        title: '编辑功能待实现',
        icon: 'none'
      })
    },
    
    /**
     * 删除地址
     */
    deleteAddress(index) {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这个地址吗？',
        success: (res) => {
          if (res.confirm) {
            try {
              this.addressList.splice(index, 1)
              uni.setStorageSync('userAddresses', this.addressList)
              uni.showToast({
                title: '删除成功',
                icon: 'success'
              })
            } catch (error) {
              console.error('删除地址失败:', error)
              uni.showToast({
                title: '删除失败',
                icon: 'none'
              })
            }
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.address-demo {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20rpx;
}

.demo-header {
  background-color: #fff;
  padding: 40rpx;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
  text-align: center;
}

.demo-title {
  font-size: 36rpx;
  font-weight: 500;
  color: #333;
}

.add-address-btn {
  background: linear-gradient(135deg, #ff6b6b, #ff4757);
  border-radius: 12rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 30rpx;
}

.btn-text {
  color: #fff;
  font-size: 32rpx;
  font-weight: 500;
}

.address-list {
  background-color: #fff;
  border-radius: 12rpx;
  overflow: hidden;
}

.list-title {
  padding: 30rpx;
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
  border-bottom: 1rpx solid #f0f0f0;
}

.address-item {
  display: flex;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.address-item:last-child {
  border-bottom: none;
}

.address-info {
  flex: 1;
}

.address-header {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.receiver-name {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
  margin-right: 20rpx;
}

.receiver-phone {
  font-size: 28rpx;
  color: #666;
  margin-right: 20rpx;
}

.default-tag {
  background-color: #ff4757;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.address-detail {
  font-size: 28rpx;
  color: #666;
  line-height: 1.4;
}

.address-actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 20rpx;
}

.action-btn {
  font-size: 24rpx;
  padding: 8rpx 16rpx;
  border-radius: 6rpx;
  text-align: center;
  margin-bottom: 8rpx;
}

.edit-btn {
  background-color: #f0f0f0;
  color: #666;
}

.delete-btn {
  background-color: #ff4757;
  color: #fff;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 40rpx;
  background-color: #fff;
  border-radius: 12rpx;
}

.empty-image {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 30rpx;
  opacity: 0.6;
}

.empty-text {
  font-size: 32rpx;
  color: #999;
  margin-bottom: 16rpx;
}

.empty-tip {
  font-size: 26rpx;
  color: #ccc;
}
</style>