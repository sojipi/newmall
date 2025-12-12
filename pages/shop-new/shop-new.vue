<template>
	<view class="shop-container">
		<!-- 顶部视频tab -->
		<view class="video-tab-container">
			<scroll-view scroll-x class="video-tab-scroll" :current="currentVideoIndex" @scrollend="onVideoScrollEnd">
				<view v-for="(video, index) in videoList" :key="index" class="video-tab-item" :class="{ active: currentVideoIndex === index }">
					<video :src="video.url" class="video-item" autoplay loop muted></video>
					<text class="video-title">{{ video.title }}</text>
				</view>
			</scroll-view>
			<view class="video-tab-indicators">
				<view v-for="(video, index) in videoList" :key="index" class="indicator" :class="{ active: currentVideoIndex === index }"></view>
			</view>
		</view>

		<!-- 固定搜索栏 -->
		<view class="search-section" :class="{ 'sticky': isSearchSticky }">
			<view class="search-box">
					<image src="/assets/CodeBubbyAssets/4134_4339/29.svg" mode="aspectFit" class="search-icon"></image>
					<input 
						type="text" 
						placeholder="请输入产品名称，型号，关键字"
						v-model="searchKeyword"
						@confirm="searchProducts"
						class="search-input"
					/>
				</view>
			<text class="search-btn" @click="searchProducts">搜索</text>
		</view>

		<!-- 店铺头部信息卡片 -->
		<view class="shop-header-card">
			<view class="shop-main-info">
				<image :src="shopInfo.avatar || shopInfo.logoImg || '/assets/CodeBubbyAssets/4134_4339/9.png'" mode="aspectFill" class="shop-logo"></image>
				<view class="shop-details">
					<view class="shop-name">{{ shopInfo.name || shopInfo.storeName || '奶之鲜鲜奶屋' }}</view>
					<view class="shop-stats">
						<view class="stat-item">
							<view class="icon-with-text">
								<image src="/assets/CodeBubbyAssets/4134_4339/6.svg" mode="aspectFit" class="stat-icon1"></image>
								<text class="guarantee-text">{{ formatNumber(shopInfo.seeTotal) || '9351' }}</text>
							</view>
						</view>
						<view class="stat-item">
							<image src="/assets/CodeBubbyAssets/4134_4339/7.svg" mode="aspectFit" class="stat-icon"></image>
							<text class="stat-value">{{ formatNumber(shopInfo.evaluateTotal) || '85' }}</text>
						</view>
						<view class="stat-item">
							<image src="/assets/CodeBubbyAssets/4134_4339/8.svg" mode="aspectFit" class="stat-icon"></image>
							<text class="stat-value">{{ formatNumber(shopInfo.fansTotal) || '728' }}</text>
						</view>
					</view>
					<view class="shop-info-line">
						<text class="distance"> {{ shopInfo.distance || '距您9999米' }}</text>
						<text class="divider">|</text>
						<text class="sales">已售 {{ shopInfo.orderTotal || 999 }} 单</text>
					</view>
					<view class="shop-address">{{ shopInfo.address || '此处是文案内容此处是文案内容此处是文案内容' }}</view>
				</view>
				<view class="shop-actions">
					<view class="action-btn" @click="toggleFollow">
						<image :src="isFollowed ? '/assets/CodeBubbyAssets/4134_4339/10.svg' : '/assets/CodeBubbyAssets/4134_4339/11.svg'" mode="aspectFit" class="action-icon"></image>
						<text class="action-text">{{ isFollowed ? '已关注' : '关注' }}</text>
					</view>
					<view class="action-btn" @click="contactShop">
						<image src="/assets/CodeBubbyAssets/4134_4339/14.svg" mode="aspectFit" class="action-icon"></image>
						<text class="action-text">询问</text>
					</view>
					<view class="action-btn" @click="callShop">
						<image src="/assets/CodeBubbyAssets/4134_4339/12.svg" mode="aspectFit" class="action-icon"></image>
						<text class="action-text">电话</text>
					</view>
					<view class="action-btn" @click="shareShop">
						<image src="/assets/CodeBubbyAssets/4134_4339/13.svg" mode="aspectFit" class="action-icon"></image>
						<text class="action-text">分享</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 店铺公告 -->
		<view class="shop-notice">
			<image src="/assets/CodeBubbyAssets/4134_4339/18.svg" mode="aspectFit" class="notice-icon"></image>
			<view class="notice-content">
				<text class="notice-text">受疫情影响，部分地区配送延迟通知受疫情影响，部分地区配送延迟通知</text>
			</view>
		</view>

		<!-- 店铺展示 -->
		<view class="shop-showcase">
			<view class="showcase-header">
				<text class="showcase-title">店铺展示</text>
				<image src="/assets/CodeBubbyAssets/4134_4339/17.svg" mode="aspectFit" class="showcase-icon"></image>
			</view>
			<image :src="shopInfo.showcaseImg || '/assets/CodeBubbyAssets/4134_4339/16.png'" mode="aspectFit" class="showcase-main-img"></image>
			<view class="showcase-thumbnails">
				<image v-for="(img, index) in shopInfo.thumbnailImgs || ['/assets/CodeBubbyAssets/4134_4339/80.png', '/assets/CodeBubbyAssets/4134_4339/79.png', '/assets/CodeBubbyAssets/4134_4339/65.png']" :key="index" :src="img" mode="aspectFit" class="thumbnail-img"></image>
			</view>
		</view>

		<!-- 新品上市 -->
		<view class="new-products">
			<view class="new-products-header">
				<text class="new-products-title">新品上市</text>
			</view>
			<scroll-view scroll-x class="new-products-scroll">
				<view v-for="(product, index) in newProducts" :key="index" class="new-product-item" @click="goToProduct(product)">
					<image :src="product.image || '/assets/CodeBubbyAssets/4134_4339/16.png'" mode="aspectFit" class="new-product-img"></image>
					<text class="new-product-name">{{ product.name || '此处是文案内容' }}</text>
					<text class="new-product-price">¥{{ product.price || '17.00' }}</text>
					<view class="new-product-cart" @click.stop="addToCart(product)">
						<image src="/assets/CodeBubbyAssets/4134_4339/24.svg" mode="aspectFit" class="cart-icon"></image>
					</view>
				</view>
			</scroll-view>
		</view>

		<!-- 主体内容区域 -->
		<view class="main-content">
			<view class="product-tabs" :class="{ 'sticky': isTabSticky }">
				<view class="tab-item" :class="{ active: activeTab === 'all' }" @click="switchTab('all')">全部商品</view>
				<view class="tab-item" :class="{ active: activeTab === 'new' }" @click="switchTab('new')">新品上市</view>
				<view class="tab-item" :class="{ active: activeTab === 'promotion' }" @click="switchTab('promotion')">正在促销</view>
			</view>

			<view class="sub-category-tabs" :class="{ 'sticky': isTabSticky }">
				<view class="sub-tab-item" :class="{ active: activeSubCategory === '' }" @click="switchSubCategory('')">全部</view>
				<view class="sub-tab-item" :class="{ active: activeSubCategory === 'category1' }" @click="switchSubCategory('category1')">分类1</view>
				<view class="sub-tab-item" :class="{ active: activeSubCategory === 'category2' }" @click="switchSubCategory('category2')">分类2</view>
				<view class="sub-tab-item" :class="{ active: activeSubCategory === 'category3' }" @click="switchSubCategory('category3')">分类3</view>
			</view>

			<scroll-view scroll-y class="main-scroll" @scroll="onPageScroll">
				<!-- 商品列表 -->
				<view class="products-list">
					<view v-for="(product, index) in currentProducts" :key="index" class="product-item" @click="goToProduct(product)">
							<view class="product-image">
								<image :src="product.image || '/assets/CodeBubbyAssets/4134_4339/16.png'" mode="aspectFill"></image>
								<image v-if="product.isPromotion" class="product-tag-img" src="/assets/CodeBubbyAssets/4134_4339/12.svg" mode="aspectFit"></image>
							</view>
						<view class="product-info">
							<text class="product-title">{{ product.title || '此处是文案内容' }}</text>
							<view class="product-price">
								<text class="price">¥{{ product.price || '17.00' }}</text>
								<text class="original-price" v-if="product.originalPrice">¥{{ product.originalPrice }}</text>
							</view>
							<view class="product-bottom-row">
								<view class="product-sales" v-if="product.isPromotion">
									<text>促销价¥{{ product.promotionPrice || '17.00' }}</text>
								</view>
								<view class="product-cart" @click.stop="addToCart(product)">
									<image src="/assets/CodeBubbyAssets/4134_4339/13.svg" mode="aspectFit" class="cart-icon"></image>
								</view>
							</view>
						</view>
					</view>
				</view>

				<!-- 加载更多 -->
				<view class="load-more" v-if="hasMore">
					<text>加载更多</text>
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			// 视频tab数据
			videoList: [
					{ url: '/assets/CodeBubbyAssets/4134_4339/16.png', title: '视频1' },
					{ url: '/assets/CodeBubbyAssets/4134_4339/79.png', title: '视频2' },
					{ url: '/assets/CodeBubbyAssets/4134_4339/65.png', title: '视频3' }
				],
			currentVideoIndex: 0,
			videoInterval: null,

			// 搜索相关
			searchKeyword: '',
			isSearchSticky: false,

			// 店铺信息
			shopInfo: {},
			isFollowed: true,

			// 新品列表
			newProducts: [
				{ id: 1, name: '此处是文案内容', price: '17.00', image: '/assets/CodeBubbyAssets/4134_4339/16.png' },
				{ id: 2, name: '此处是文案内容', price: '17.00', image: '/assets/CodeBubbyAssets/4134_4339/79.png' },
				{ id: 3, name: '此处是文案内容', price: '17.00', image: '/assets/CodeBubbyAssets/4134_4339/65.png' }
			],

			// 分页和分类
			activeTab: 'all',
			activeSubCategory: '',
			isTabSticky: false,
			tabOffsetTop: 0,

			// 商品列表
			currentProducts: [],
			hasMore: true,
			page: 1
		};
	},
	onLoad() {
		// 初始化视频自动轮播
		this.startVideoAutoPlay();
		// 模拟加载商品数据
		this.loadProducts();
	},
	onUnload() {
		// 清理定时器
		if (this.videoInterval) {
			clearInterval(this.videoInterval);
		}
	},
	methods: {
		// 视频自动轮播
		startVideoAutoPlay() {
			this.videoInterval = setInterval(() => {
				this.currentVideoIndex = (this.currentVideoIndex + 1) % this.videoList.length;
			}, 3000);
		},
		// 视频滚动结束
		onVideoScrollEnd(e) {
			// 根据滚动位置计算当前视频索引
			const scrollLeft = e.detail.scrollLeft;
			const itemWidth = uni.getSystemInfoSync().windowWidth;
			this.currentVideoIndex = Math.round(scrollLeft / itemWidth);
		},
		// 页面滚动
		onPageScroll(e) {
			if (e && e.detail) {
				const scrollTop = e.detail.scrollTop;
				// 搜索栏固定
				this.isSearchSticky = scrollTop > 100;
				// 分页标签吸顶
				this.isTabSticky = scrollTop > 1000;
			}
		},
		// 切换分页
		switchTab(tab) {
			this.activeTab = tab;
			this.page = 1;
			this.loadProducts();
		},
		// 切换子分类
		switchSubCategory(subCategory) {
			this.activeSubCategory = subCategory;
			this.page = 1;
			this.loadProducts();
		},
		// 加载商品
		loadProducts() {
			// 模拟加载数据
			setTimeout(() => {
				const newProducts = Array(10).fill().map((_, index) => ({
								id: index + 1,
								title: '此处是文案内容此处是文案内容',
								price: '17.00',
								originalPrice: '20.00',
								isPromotion: index % 3 === 0,
								promotionPrice: '15.00',
								image: `/assets/CodeBubbyAssets/4134_4339/${index % 8 + 1}.png`
							}));
				if (this.page === 1) {
					this.currentProducts = newProducts;
				} else {
					this.currentProducts = [...this.currentProducts, ...newProducts];
				}
				this.page++;
			}, 500);
		},
		// 搜索商品
		searchProducts() {
			// 搜索逻辑
			console.log('搜索:', this.searchKeyword);
		},
		// 关注店铺
		toggleFollow() {
			this.isFollowed = !this.isFollowed;
		},
		// 联系店铺
		contactShop() {
			// 联系逻辑
			console.log('联系店铺');
		},
		// 电话联系
		callShop() {
			// 电话逻辑
			console.log('电话联系');
		},
		// 分享店铺
		shareShop() {
			// 分享逻辑
			console.log('分享店铺');
		},
		// 跳转到商品详情
		goToProduct(product) {
			// 跳转逻辑
			console.log('跳转到商品详情:', product);
		},
		// 添加到购物车
		addToCart(product) {
			// 添加购物车逻辑
			console.log('添加到购物车:', product);
		},
		// 格式化数字
		formatNumber(num) {
			if (num >= 10000) {
				return (num / 10000).toFixed(1) + '万';
			}
			return num;
		}
	}
};
</script>

<style scoped>
/* 视频tab容器 */
.video-tab-container {
	width: 100%;
	height: 200px;
	background: #000;
}
.video-tab-scroll {
	height: 180px;
}
.video-tab-item {
	width: 100%;
	height: 180px;
	position: relative;
}
.video-item {
	width: 100%;
	height: 100%;
}
.video-title {
	position: absolute;
	bottom: 20rpx;
	left: 20rpx;
	color: #fff;
	font-size: 28rpx;
}
.video-tab-indicators {
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 10rpx;
	padding: 10rpx 0;
}
.indicator {
	width: 12rpx;
	height: 12rpx;
	border-radius: 50%;
	background: #666;
}
.indicator.active {
	background: #fff;
}

/* 搜索栏 */
.search-section {
	padding: 20rpx;
	background: #fff;
	z-index: 999;
}
.search-section.sticky {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}
.search-box {
	display: flex;
	align-items: center;
	background: #f5f5f5;
	border-radius: 40rpx;
	padding: 12rpx 20rpx;
	flex: 1;
}
.search-icon {
	width: 24rpx;
	height: 24rpx;
	margin-right: 16rpx;
}
.search-input {
	flex: 1;
	font-size: 28rpx;
	color: #333;
}
.search-btn {
	font-size: 28rpx;
	color: #333;
	margin-left: 16rpx;
}

/* 店铺头部卡片 */
.shop-header-card {
	padding: 30rpx;
	background: #fff;
	border-radius: 20rpx;
	margin: 20rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}
.shop-main-info {
	display: flex;
	gap: 30rpx;
}
.shop-logo {
	width: 120rpx;
	height: 120rpx;
	border-radius: 20rpx;
}
.shop-details {
	flex: 1;
}
.shop-name {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 20rpx;
}
.shop-stats {
	display: flex;
	gap: 30rpx;
	margin-bottom: 20rpx;
}
.stat-item {
	display: flex;
	align-items: center;
	gap: 10rpx;
}
.stat-icon {
	width: 24rpx;
	height: 24rpx;
}
.stat-icon1 {
	width: 24rpx;
	height: 24rpx;
}
.guarantee-text {
	font-size: 14rpx;
	color: #fff;
	background: #323233;
	padding: 4rpx 8rpx;
	border-radius: 6rpx;
}
.stat-value {
	font-size: 26rpx;
	color: #666;
}
.shop-info-line {
	display: flex;
	gap: 20rpx;
	margin-bottom: 20rpx;
}
.distance, .sales {
	font-size: 26rpx;
	color: #666;
}
.divider {
	color: #999;
}
.shop-address {
	font-size: 26rpx;
	color: #666;
	line-height: 36rpx;
}
.shop-actions {
	display: flex;
	justify-content: space-around;
	margin-top: 30rpx;
	padding-top: 20rpx;
	border-top: 1rpx solid #f5f5f5;
}
.action-btn {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10rpx;
}
.action-icon {
	width: 36rpx;
	height: 36rpx;
}
.action-text {
	font-size: 22rpx;
	color: #333;
}

/* 店铺公告 */
.shop-notice {
	padding: 16rpx 20rpx;
	background: #fff;
	margin: 0 20rpx 20rpx 20rpx;
	border-radius: 10rpx;
	display: flex;
	align-items: center;
	gap: 12rpx;
}
.notice-icon {
	width: 24rpx;
	height: 24rpx;
}
.notice-content {
	flex: 1;
}
.notice-text {
	font-size: 24rpx;
	color: #666;
}

/* 店铺展示 */
.shop-showcase {
	padding: 20rpx;
	background: #fff;
	margin: 0 20rpx 20rpx 20rpx;
	border-radius: 10rpx;
}
.showcase-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
}
.showcase-title {
	font-size: 32rpx;
	font-weight: 500;
	color: #333;
}
.showcase-icon {
	width: 24rpx;
	height: 24rpx;
}
.showcase-main-img {
	width: 100%;
	height: 210rpx;
	border-radius: 10rpx;
	margin-bottom: 20rpx;
}
.showcase-thumbnails {
	display: flex;
	gap: 20rpx;
}
.thumbnail-img {
	width: 105rpx;
	height: 105rpx;
	border-radius: 10rpx;
}

/* 新品上市 */
.new-products {
	padding: 20rpx;
	background: #fff;
	margin: 0 20rpx 20rpx 20rpx;
	border-radius: 10rpx;
}
.new-products-header {
	margin-bottom: 20rpx;
}
.new-products-title {
	font-size: 32rpx;
	font-weight: 500;
	color: #333;
}
.new-products-scroll {
	white-space: nowrap;
}
.new-product-item {
	display: inline-block;
	width: 105rpx;
	margin-right: 20rpx;
}
.new-product-img {
	width: 105rpx;
	height: 105rpx;
	border-radius: 10rpx;
	margin-bottom: 12rpx;
}
.new-product-name {
	font-size: 24rpx;
	color: #333;
	margin-bottom: 8rpx;
}
.new-product-price {
	font-size: 24rpx;
	color: #FA4D0E;
	font-weight: 700;
}
.new-product-cart {
	position: relative;
	width: 24rpx;
	height: 24rpx;
	margin-top: 8rpx;
}

/* 主体内容 */
.main-content {
	margin: 0 20rpx 20rpx 20rpx;
}
.main-scroll {
	height: calc(100vh - 160rpx);
}

/* 分页标签 */
.product-tabs {
	display: flex;
	justify-content: space-around;
	padding: 20rpx 0;
	background-color: #ffffff;
	border-bottom: 1rpx solid #f5f5f5;
	z-index: 999;
}
.product-tabs.sticky {
	position: fixed;
	top: 80rpx;
	left: 0;
	right: 0;
	box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}
.tab-item {
	padding: 10rpx 20rpx;
	font-size: 28rpx;
	color: #333;
	cursor: pointer;
	transition: color 0.3s;
}
.tab-item.active {
	color: #007AFF;
	font-weight: bold;
}

/* 子分类标签 */
.sub-category-tabs {
	display: flex;
	justify-content: space-around;
	padding: 20rpx 0;
	background-color: #ffffff;
	border-bottom: 1rpx solid #f5f5f5;
	z-index: 999;
}
.sub-category-tabs.sticky {
	position: fixed;
	top: 160rpx;
	left: 0;
	right: 0;
	box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}
.sub-tab-item {
	padding: 10rpx 20rpx;
	font-size: 26rpx;
	color: #666;
	cursor: pointer;
	transition: color 0.3s;
}
.sub-tab-item.active {
	color: #007AFF;
	font-weight: bold;
}

/* 商品列表 */
.products-list {
	padding: 20rpx 0;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 20rpx;
}
.product-item {
	display: flex;
	flex-direction: column;
	padding: 20rpx;
	background: #fff;
	border-radius: 10rpx;
	box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}
.product-image {
	width: 100%;
	height: 200rpx;
	position: relative;
	margin-bottom: 20rpx;
}
.product-image image {
	width: 100%;
	height: 100%;
	border-radius: 10rpx;
}
.product-tag-img {
	position: absolute;
	top: 0;
	right: 0;
	width: 32rpx;
	height: 32rpx;
}
.product-info {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
}
.product-title {
	font-size: 28rpx;
	color: #333;
	line-height: 36rpx;
	margin-bottom: 12rpx;
}
.product-price {
	display: flex;
	gap: 16rpx;
	align-items: center;
	margin-bottom: 12rpx;
}
.price {
	font-size: 32rpx;
	color: #FA4D0E;
	font-weight: 700;
}
.original-price {
	font-size: 24rpx;
	color: #999;
	text-decoration: line-through;
}
.product-bottom-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
}
.product-sales {
	font-size: 24rpx;
	color: #999;
}
.product-cart {
	width: 40rpx;
	height: 40rpx;
}
.cart-icon {
	width: 100%;
	height: 100%;
}

/* 加载更多 */
.load-more {
	text-align: center;
	padding: 40rpx 0;
	color: #999;
}
</style>