<template>
  <view class="new-shop-page">
    <!-- 固定搜索栏 -->
    <view class="search-bar">
      <input class="search-input" placeholder="搜索商品" />
      <view class="search-icon">🔍</view>
    </view>

    <!-- 顶部视频tab -->
    <view class="video-tab">
      <swiper class="video-swiper" autoplay interval="3000" circular indicator-dots>
        <swiper-item v-for="(item, index) in videoList" :key="index">
          <video :src="item.videoUrl" autoplay loop muted></video>
        </swiper-item>
      </swiper>
    </view>

    <!-- 店铺信息 -->
    <view class="shop-info">
      <image class="shop-avatar" :src="shopInfo.avatar" />
      <view class="shop-detail">
        <text class="shop-name">{{ shopInfo.name }}</text>
        <text class="shop-desc">{{ shopInfo.desc }}</text>
        <view class="shop-stats">
          <text class="stat-item">{{ shopInfo.fans }}粉丝</text>
          <text class="stat-item">{{ shopInfo.goods }}商品</text>
          <text class="stat-item">{{ shopInfo.sales }}销量</text>
        </view>
      </view>
      <view class="shop-actions">
        <button class="action-btn" :class="{ active: isFollowed }" @click="toggleFollow">
          {{ isFollowed ? '已关注' : '关注' }}
        </button>
        <button class="action-btn" @click="contactShop">询问</button>
        <button class="action-btn" @click="callShop">电话</button>
        <button class="action-btn" @click="shareShop">分享</button>
      </view>
    </view>

    <!-- 店铺公告 -->
    <view class="shop-notice">
      <view class="notice-icon">📢</view>
      <text class="notice-text">{{ shopInfo.notice }}</text>
    </view>

    <!-- 店铺展示 -->
    <view class="shop-gallery">
      <text class="section-title">店铺展示</text>
      <image class="gallery-main" :src="gallery.main" />
      <view class="gallery-thumbs">
        <image class="thumb-item" v-for="(item, index) in gallery.thumbs" :key="index" :src="item" />
      </view>
    </view>

    <!-- 商品分类tab -->
    <view class="category-tabs" :class="{ sticky: isSticky }" @scroll="onTabScroll">
      <view class="tab-item" :class="{ active: activeTab === 'all' }" @click="switchTab('all')">全部商品</view>
      <view class="tab-item" :class="{ active: activeTab === 'new' }" @click="switchTab('new')">新品上市</view>
      <view class="tab-item" :class="{ active: activeTab === 'sale' }" @click="switchTab('sale')">正在促销</view>
    </view>

    <!-- 商品列表 -->
    <view class="goods-list">
      <!-- 全部商品 -->
      <view v-if="activeTab === 'all'">
        <view class="goods-item" v-for="(item, index) in allGoods" :key="index">
          <image class="goods-img" :src="item.image" />
          <text class="goods-name">{{ item.name }}</text>
          <text class="goods-price">￥{{ item.price }}</text>
          <button class="add-btn" @click="addToCart(item)">+</button>
        </view>
      </view>

      <!-- 新品上市 -->
      <view v-if="activeTab === 'new'">
        <view class="goods-item" v-for="(item, index) in newGoods" :key="index">
          <image class="goods-img" :src="item.image" />
          <text class="goods-name">{{ item.name }}</text>
          <text class="goods-price">￥{{ item.price }}</text>
          <button class="add-btn" @click="addToCart(item)">+</button>
        </view>
      </view>

      <!-- 正在促销 -->
      <view v-if="activeTab === 'sale'">
        <view class="goods-item" v-for="(item, index) in saleGoods" :key="index">
          <image class="goods-img" :src="item.image" />
          <text class="goods-name">{{ item.name }}</text>
          <text class="goods-price">￥{{ item.price }}</text>
          <button class="add-btn" @click="addToCart(item)">+</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      // 视频列表 - 后续填充真实视频URL
      videoList: [
        { videoUrl: 'video1.mp4' },
        { videoUrl: 'video2.mp4' },
        { videoUrl: 'video3.mp4' }
      ],
      // 店铺信息 - 后续填充真实数据
      shopInfo: {
        name: '奶之鲜鲜奶屋',
        avatar: 'shop-avatar.png',
        desc: '此处是文案内容此处是文案内容此处是文案内容，此处是文案内容此处是文案内容，此处是文案内容。此处是文案内容此处是文案内容此处是文案内容此处是文案内容此处是文案内容此处是文案内容；此处是文案内容此处是文案内容此处是文案内容此处是文案内容此处是文案内容',
        fans: 9351,
        goods: 728,
        sales: 999,
        notice: '受疫情影响，部分地区配送延迟通知受疫情影响，部分地区配送延迟通知受疫情影响，部分地区配送延迟通知'
      },
      // 店铺展示图片 - 后续填充真实图片URL
      gallery: {
        main: 'gallery-main.png',
        thumbs: ['thumb1.png', 'thumb2.png', 'thumb3.png']
      },
      // 商品列表 - 后续填充真实商品数据
      allGoods: [
        { image: 'goods1.jpg', name: '鲜奶蛋糕', price: 88 },
        { image: 'goods2.jpg', name: '酸奶', price: 12 },
        { image: 'goods3.jpg', name: '牛奶', price: 6 },
        { image: 'goods4.jpg', name: '奶酪', price: 38 },
        { image: 'goods5.jpg', name: '奶片', price: 15 },
        { image: 'goods6.jpg', name: '奶茶', price: 18 },
        { image: 'goods7.jpg', name: '奶糖', price: 22 },
        { image: 'goods8.jpg', name: '奶油', price: 35 },
        { image: 'goods9.jpg', name: '黄油', price: 45 },
        { image: 'goods10.jpg', name: '奶粉', price: 128 },
        { image: 'goods11.jpg', name: '牛奶巧克力', price: 58 },
        { image: 'goods12.jpg', name: '牛奶面包', price: 15 },
        { image: 'goods13.jpg', name: '牛奶饼干', price: 12 },
        { image: 'goods14.jpg', name: '牛奶布丁', price: 25 },
        { image: 'goods15.jpg', name: '牛奶冰淇淋', price: 30 },
        { image: 'goods16.jpg', name: '牛奶果冻', price: 18 },
        { image: 'goods17.jpg', name: '牛奶蛋糕卷', price: 45 },
        { image: 'goods18.jpg', name: '牛奶蛋挞', price: 28 },
        { image: 'goods19.jpg', name: '牛奶泡芙', price: 32 },
        { image: 'goods20.jpg', name: '牛奶甜甜圈', price: 22 }
      ],
      newGoods: [
        { image: 'goods21.jpg', name: '新品鲜奶蛋糕', price: 98 },
        { image: 'goods22.jpg', name: '新品酸奶', price: 15 },
        { image: 'goods23.jpg', name: '新品牛奶', price: 8 },
        { image: 'goods24.jpg', name: '新品奶酪', price: 45 },
        { image: 'goods25.jpg', name: '新品奶片', price: 18 },
        { image: 'goods26.jpg', name: '新品奶茶', price: 20 },
        { image: 'goods27.jpg', name: '新品奶糖', price: 25 },
        { image: 'goods28.jpg', name: '新品奶油', price: 40 },
        { image: 'goods29.jpg', name: '新品黄油', price: 50 },
        { image: 'goods30.jpg', name: '新品奶粉', price: 138 }
      ],
      saleGoods: [
        { image: 'goods31.jpg', name: '促销鲜奶蛋糕', price: 78 },
        { image: 'goods32.jpg', name: '促销酸奶', price: 9.9 },
        { image: 'goods33.jpg', name: '促销牛奶', price: 4.9 },
        { image: 'goods34.jpg', name: '促销奶酪', price: 35 },
        { image: 'goods35.jpg', name: '促销奶片', price: 12 },
        { image: 'goods36.jpg', name: '促销奶茶', price: 15 },
        { image: 'goods37.jpg', name: '促销奶糖', price: 18 },
        { image: 'goods38.jpg', name: '促销奶油', price: 30 },
        { image: 'goods39.jpg', name: '促销黄油', price: 40 },
        { image: 'goods40.jpg', name: '促销奶粉', price: 108 }
      ],
      // 状态
      isFollowed: false,
      activeTab: 'all',
      isSticky: false
    };
  },
  methods: {
    toggleFollow() {
      this.isFollowed = !this.isFollowed;
    },
    contactShop() {
      // 询问店铺逻辑
    },
    callShop() {
      // 拨打电话逻辑
    },
    shareShop() {
      // 分享店铺逻辑
    },
    switchTab(tab) {
      this.activeTab = tab;
    },
    addToCart(item) {
      // 添加到购物车逻辑
    },
    onTabScroll(e) {
      // 监听滚动实现吸顶效果
      const scrollTop = e.detail.scrollTop;
      this.isSticky = scrollTop > 1000; // 可根据实际调整阈值
    }
  }
};
</script>

<style scoped>
/* 固定搜索栏 */
.search-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 50px;
  background: white;
  display: flex;
  align-items: center;
  padding: 0 15px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.search-input {
  flex: 1;
  height: 35px;
  background: #f0f0f0;
  border-radius: 20px;
  padding: 0 15px;
}

.search-icon {
  margin-left: 10px;
  font-size: 20px;
}

/* 视频tab */
.video-tab {
  margin-top: 50px; /* 避开固定搜索栏 */
}

.video-swiper {
  width: 100%;
  height: 200px;
}

video {
  width: 100%;
  height: 100%;
}

/* 店铺信息 */
.shop-info {
  padding: 15px;
  background: white;
  display: flex;
  flex-direction: column;
}

.shop-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  margin: 0 auto;
}

.shop-detail {
  text-align: center;
  margin: 10px 0;
}

.shop-name {
  font-size: 18px;
  font-weight: bold;
  display: block;
  margin-bottom: 5px;
}

.shop-desc {
  font-size: 14px;
  color: #666;
  display: block;
  margin-bottom: 10px;
}

.shop-stats {
  display: flex;
  justify-content: space-around;
}

.stat-item {
  font-size: 12px;
  color: #999;
}

.shop-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 10px;
}

.action-btn {
  width: 70px;
  height: 35px;
  border-radius: 20px;
  border: none;
  background: #f0f0f0;
  font-size: 14px;
}

.action-btn.active {
  background: #ff6600;
  color: white;
}

/* 店铺公告 */
.shop-notice {
  background: #fff8e1;
  padding: 10px 15px;
  display: flex;
  align-items: center;
  margin: 10px 0;
}

.notice-icon {
  font-size: 20px;
  margin-right: 10px;
}

.notice-text {
  font-size: 14px;
  color: #ff6600;
  flex: 1;
}

/* 店铺展示 */
.shop-gallery {
  background: white;
  padding: 15px;
  margin-bottom: 10px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  display: block;
  margin-bottom: 10px;
}

.gallery-main {
  width: 100%;
  height: 200px;
  border-radius: 10px;
  margin-bottom: 10px;
}

.gallery-thumbs {
  display: flex;
  justify-content: space-around;
}

.thumb-item {
  width: 100px;
  height: 100px;
  border-radius: 10px;
}

/* 商品分类tab */
.category-tabs {
  display: flex;
  background: white;
  padding: 10px 0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.category-tabs.sticky {
  position: fixed;
  top: 50px;
  left: 0;
  right: 0;
  z-index: 999;
}

.tab-item {
  flex: 1;
  text-align: center;
  font-size: 16px;
  padding: 10px 0;
  cursor: pointer;
}

.tab-item.active {
  color: #ff6600;
  border-bottom: 2px solid #ff6600;
}

/* 商品列表 */
.goods-list {
  padding: 10px;
}

.goods-item {
  background: white;
  margin-bottom: 10px;
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
}

.goods-img {
  width: 100%;
  height: 150px;
  border-radius: 10px;
  margin-bottom: 10px;
}

.goods-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 5px;
}

.goods-price {
  font-size: 16px;
  color: #ff6600;
  font-weight: bold;
  margin-bottom: 10px;
}

.add-btn {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: #ff6600;
  color: white;
  font-size: 20px;
  align-self: flex-end;
}
</style>
