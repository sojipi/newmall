<template>
	<view class="shop-container">
		<!-- 轮播图 -->
		<view class="carousel" v-if="carouselList && carouselList.length > 0">
			<swiper indicator-dots circular=true duration="400">
				<swiper-item class="swiper-item" v-for="(item,index) in carouselList" :key="index">
					<view class="image-wrapper" @click="onCarouselItemClick(item)">
						<video
							v-if="item.isVideo"
							:id="'carousel-video-' + index"
							:src="item.fileUrl"
							class="carousel-video"
							:controls="item.playing"
							:autoplay="false"
							@ended="item.playing = false"
						></video>
						<image
							v-else
							:src="item.fileUrl"
							class="loaded"
							mode="aspectFill"
						></image>
						<view v-if="item.isVideo && !item.playing" class="play-btn" @click.stop="playVideo(index, item)">
							<image src="/static/icons/play.png" mode="aspectFit" class="play-icon"></image>
						</view>
					</view>
				</swiper-item>
			</swiper>
		</view>


		<!-- 店铺头部信息卡片 -->
		<view class="shop-header-card">
			<view class="shop-main-info">
				<view class="shop-logo-section">
					<image :src="shopInfo.avatar || shopInfo.logoImg || '/static/temp/shop-avatar.jpg'" mode="aspectFill" class="shop-logo"></image>
				</view>
				<view class="shop-details">
					<view class="shop-name">{{ shopInfo.name || shopInfo.storeName || '胖师傅商馆' }}</view>
					<view class="shop-stats">
						<view class="stat-item">
							<view class="icon-with-text">
								<image src="/static/icons/1.svg" mode="aspectFit" class="stat-icon1"></image>
								<text class="guarantee-text">保</text>
							</view>
						</view>
							<view class="stat-item">
							<image src="/static/icons/2.svg" mode="aspectFit" class="stat-icon"></image>
							<text class="stat-value">{{ formatNumber(shopInfo.seeTotal) || '9351' }}</text>
						</view>
						<view class="stat-item">
							<image src="/static/icons/3.svg" mode="aspectFit" class="stat-icon"></image>
							<text class="stat-value">{{ formatNumber(shopInfo.evaluateTotal) || '51' }}</text>
						</view>
						<view class="stat-item">
							<image src="/static/icons/4.svg" mode="aspectFit" class="stat-icon"></image>
							<text class="stat-value">{{ formatNumber(shopInfo.fansTotal) || '93' }}</text>
						</view>
					</view>
					<!-- <view class="shop-address">{{ shopInfo.address || '陕西省西市市介休市义棠镇 44 号门店' }}</view> -->
					
				</view>
				<view class="shop-location-icon">
					<!-- <image :src="qrcodeUrl || '/static/icons/7.svg'" mode="aspectFit" class="location-img" @click="openQrcodeModal"></image> -->
					<view class="phone-section">
						<image src="/static/icons/8.svg" mode="aspectFit" class="phone-bg"></image>
						<view class="phone-content" @click="callShopPhone">
							<image src="/static/icons/9.svg" mode="aspectFit" class="phone-icon"></image>
							<text class="phone-text">电话</text>
						</view>
					</view>
				</view>
				
			</view>
			<!-- shop-info-line 移动到 shop-main-info 下面 -->
			<view class="shop-info-line">
				<text class="distance"> {{ shopInfo.distance || '1.2公里' }}</text>
				<text class="divider">|</text>
				<text class="sales">已售 {{ shopInfo.orderTotal || 59 }} 单</text>
			</view>
			
			<!-- 运费说明区域 -->
			<view class="delivery-info-bar">
				<view class="delivery-content">
					<text class="delivery-tag">1.5 公里免运费</text>
					<text class="delivery-desc">单笔订单满 20 元免运费限2.5 公里内</text>
					<text class="delivery-desc2">量大有折扣</text>

				</view>
			</view>
			<view class="shop-notice" v-if="shopInfo.storeIntroduce || shopInfo.storeAdverDesc">
				<image src="/static/icons/6.svg" mode="aspectFit" class="notice-icon"></image>
				<view class="notice-content">
					<view class="notice-scroll-wrapper">
						<text
							class="notice-text"
							:class="{ 'scrolling': noticeNeedsScroll }"
							:style="{ animationDuration: noticeScrollDuration + 's' }"
						>
							{{ shopInfo.storeIntroduce || shopInfo.storeAdverDesc || '商家公告内容' }}
						</text>
						<text
							v-if="noticeNeedsScroll"
							class="notice-text notice-text-clone"
							:style="{ animationDuration: noticeScrollDuration + 's' }"
						>
							{{ shopInfo.storeIntroduce || shopInfo.storeAdverDesc || '商家公告内容' }}
						</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 搜索栏 -->
		<view class="search-section" style="display: flex; align-items: center; padding: 0 20rpx;">
			<view class="search-box" style="display: flex; align-items: center; background: #f5f5f5; border-radius: 16rpx; padding: 12rpx 16rpx; flex: 1;">
				<image src="/static/icons/29.svg" mode="aspectFit" class="search-icon"></image>
				<input 
					type="text" 
					placeholder="请输入产品名称，型号，关键字"
					v-model="searchKeyword"
					@confirm="searchProducts"
					class="search-input"
					style="flex: 1; border: none; background: transparent; font-size: 28rpx; color: #333; outline: none;"
				/>
			</view>
			<text class="search-btn" @click="searchProducts" style="color: #333; font-size: 28rpx; margin-left: 16rpx; cursor: pointer;">搜索</text>
		</view>

		<!-- 商铺中心信息 -->
		<view class="store-center">
			<!-- 店铺展示 -->
			<view class="store-banner">
				<h2>店铺展示</h2>
				<view class="banner-list">
					<view class="banner-item" v-for="(image, index) in storeCenterInfo.bannerList" :key="index">
						<image :src="image" mode="aspectFit"></image>
					</view>
				</view>
			</view>

			<!-- 新品上市 -->
			<view class="new-products">
				<h2>新品上市</h2>
				<view class="product-list">
					<view class="product-card" v-for="(product, index) in newGoodList" :key="index">
						<view class="product-image">
							<image :src="product.image" mode="aspectFit"></image>
						</view>
						<view class="product-name">{{ product.title }}</view>
						<view class="product-price">¥{{ product.price }}</view>
						<view class="add-to-cart" @click="addProductToCart(product)">
							<image src="/static/icons/cart.svg" mode="aspectFit"></image>
						</view>
					</view>
				</view>
			</view>

			<!-- 正在促销 -->
			<view class="promotion-products">
				<h2>正在促销</h2>
				<view class="product-list">
					<view class="product-card" v-for="(product, index) in promotionGoodList" :key="index">
						<view class="product-image">
							<image :src="product.image" mode="aspectFit"></image>
						</view>
						<view class="product-name">{{ product.title }}</view>
						<view class="product-price">¥{{ product.price }}</view>
						<view class="add-to-cart" @click="addProductToCart(product)">
							<image src="/static/icons/cart.svg" mode="aspectFit"></image>
						</view>
					</view>
				</view>
			</view>

			<!-- 为你推荐 -->
			<view class="recommended-products">
				<h2>为你推荐</h2>
				<view class="recommended-list">
					<view class="recommended-card" v-for="(product, index) in recommendedGoodList.slice(0, 2)" :key="index">
						<view class="product-image">
							<image :src="product.image" mode="aspectFit"></image>
						</view>
						<view class="product-name">{{ product.title }}</view>
						<view class="product-price">¥{{ product.price }}</view>
						<view class="add-to-cart" @click="addProductToCart(product)">
							<image src="/static/icons/cart.svg" mode="aspectFit"></image>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 主体内容区域：左右布局（隐藏） -->
		<view class="main-content" style="display: none;">
			<!-- 左侧分类 -->
			<view class="left-categories">
				<scroll-view scroll-y class="category-scroll">
					<view 
						v-for="(item, index) in categories" 
						:key="index"
						class="category-item"
						:class="{ active: currentCategoryIndex === index }"
						@click="switchCategory(index)"
					>
						<!-- 分类名为“团购”时，左侧显示图标 -->
						<svg v-if="(item.categoryName || item.name) === '团购'" class="group-buy-svg" xmlns="http://www.w3.org/2000/svg" width="10" height="14" viewBox="0 0 10 15" fill="none">
							<path d="M10 8.9175V9.58167C9.99024 9.614 9.9783 9.64627 9.97177 9.67932C9.90482 10.0303 9.86712 10.3905 9.76611 10.7312C9.46657 11.7365 8.90527 12.5743 8.11837 13.2582C7.51146 13.7862 6.82847 14.1666 6.04768 14.3538C5.79095 14.4155 5.52769 14.4519 5.26728 14.5H4.61254C4.58066 14.49 4.54804 14.4749 4.51551 14.4728C3.82412 14.4291 3.16901 14.2466 2.55449 13.9282C1.39274 13.3284 0.554759 12.4351 0.172029 11.1501C0.0905105 10.8755 0.0565277 10.5876 0 10.3057V9.67198C0.0246412 9.51627 0.0459726 9.3592 0.0749904 9.20356C0.198822 8.52359 0.49687 7.92147 0.891571 7.3656C1.26387 6.84242 1.65931 6.33578 2.01238 5.79934C2.39408 5.21747 2.57876 4.57159 2.47052 3.86343C2.44919 3.72353 2.42922 3.58365 2.40824 3.44448C2.42233 3.44082 2.43647 3.43792 2.45063 3.43383C3.3027 4.3392 3.44141 5.45058 3.31971 6.65155C3.35089 6.61776 3.37697 6.59424 3.39687 6.56707C4.12007 5.57542 4.43073 4.47991 4.19499 3.25284C4.04515 2.47231 3.72097 1.77063 3.18468 1.1873C2.95178 0.934705 2.67004 0.728026 2.41037 0.5H2.67837C2.70044 0.509172 2.72113 0.524982 2.74353 0.527163C3.21504 0.568234 3.65795 0.715852 4.07989 0.923332C5.04489 1.39693 5.82714 2.09706 6.48153 2.95108C7.44336 4.20775 8.06879 5.60184 8.19264 7.20698C8.24012 7.81973 8.17848 8.41523 8.01737 9.0027C7.95653 9.22519 7.87069 9.44032 7.79211 9.67196C8.10423 9.53722 8.34148 9.33129 8.52473 9.06437C9.07123 8.26657 9.224 7.37694 9.10017 6.39343C9.14041 6.44076 9.16102 6.45948 9.17509 6.48294C9.50429 7.01019 9.75054 7.57262 9.87911 8.18391C9.93018 8.42586 9.95984 8.67339 10 8.9175ZM4.85188 7.74779C4.83959 7.75661 4.82615 7.76578 4.81352 7.7746C4.79649 8.01696 4.78378 8.25962 4.76065 8.50191C4.72659 8.87164 4.63932 9.22812 4.46872 9.55969C4.26012 9.96576 3.91145 10.2183 3.52498 10.4192C3.10822 10.6372 2.84568 10.9486 2.81162 11.4402C2.77615 11.9457 2.92605 12.3705 3.32802 12.6811C3.70464 12.9719 4.14462 13.0667 4.61102 13.0509C5.35562 13.0263 5.91038 12.6675 6.13278 11.912C6.29247 11.3697 6.26639 10.8237 6.15957 10.2778C6.0136 9.52956 5.74632 8.83204 5.28896 8.22075C5.16046 8.04994 4.9982 7.90493 4.85188 7.74779Z" fill="currentColor"/>
						</svg>
						<text class="category-name-text">{{ item.categoryName || item.name }}</text>
					</view>
				</scroll-view>
			</view>

			<!-- 右侧商品列表 -->
			<view class="right-products">
				<scroll-view scroll-y class="products-scroll" @scrolltolower="loadMoreProducts" lower-threshold="50">

					<view class="products-list">
						<!-- 普通商品列表 -->
						<view
							v-for="(item, index) in currentProducts"
							:key="index"
							:class="['product-item', { 'group-buying-item': item.isGroupBuying == 1 }]"
							@click="goToProduct(item)"
						>
							<!-- 团购商品样式 -->
							<template v-if="item.isGroupBuying == 1">
								<view class="group-buying-card">
									<view class="group-product-main">
										<view class="group-product-image">
											<image :src="item.image || item.fileUrl" mode="aspectFill" class="group-img"></image>
										</view>
										<view class="group-product-details">
											<text class="group-product-title">{{ item.title || item.commodityName }}</text>
											<view class="group-buying-status">
												<text class="group-status-text">
													<text class="highlight-text">{{ (item.groupBuying && item.groupBuying.count) || 5 }}人成团</text>
													<text class="normal-text">/{{ (item.groupBuying && item.groupBuying.groupBuyingNum) || 3 }}人开团</text>
												</text>
												<view class="group-user-avatars" v-if="item.gbOrderList && item.gbOrderList.length > 0">
													<image
														v-for="(user, index) in item.gbOrderList.slice(0, 3)"
														:key="index"
														:src="getValidAvatarUrl2(user.userAvatar || user.useravatar || user.avatar || user.headImg || user.headImage || user.headImgUrl || user.face || user.photo || user.icon)"
														mode="aspectFill"
														class="user-avatar"
														@error="onAvatarError($event, user)"
														@load="handleAvatarLoad"
													></image>
												</view>
											</view>
											<text class="group-deadline">截至：{{ formatGroupDeadline(item.groupBuying && item.groupBuying.endTime) }}</text>
										</view>
									</view>
									<view class="group-buying-action">
										<view class="group-pricing">
											<text class="group-price-label">开团价</text>
											<text class="group-price-value">¥{{ getGroupBuyingPrice(item) }}</text>
										</view>
										<view class="group-action-btn" @click.stop="joinGroupBuying(item)">
											<image src="/static/icons/Group.png" mode="aspectFit" class="group-btn-img"></image>
										</view>
									</view>
								</view>
							</template>

							<!-- 普通商品样式 -->
							<template v-else>
								<view class="product-image">
									<image :src="item.image" mode="aspectFill"></image>
									<image v-if="item.isPromotion == 1" class="product-tag-img" src="/static/icons/12.svg" mode="aspectFit"></image>
									<view class="product-tag" v-else-if="item.tag">{{ item.tag }}</view>
								</view>
								<view class="product-info">
									<text class="product-title">{{ item.title }}</text>
									<view class="product-price">
										<text class="price">¥{{ item.price }}</text>
										<text class="original-price" v-if="item.originalPrice">¥{{ item.originalPrice }}</text>
									</view>
									<view class="product-bottom-row">
										<view class="product-sales" v-if="item.isPromotion == 1 && item.promotionPrice">
											<text>促销价¥{{ ('' + item.promotionPrice).replace('¥', '') }}</text>
										</view>
										<view class="product-sales" v-else>
											<text class="sales-placeholder"> </text>
										</view>
										<view class="product-cart" :class="{ 'in-cart': item.inCart || item.hasshop == 1 || item.hasShop == 1 || item.inshop == 1 }" @click.stop="addProductToCart(item)">
											<image :src="item.hasshop == 1 ? '/static/icons/17.svg' : '/static/icons/13.svg'" mode="aspectFit" class="cart-icon"></image>
										</view>
									</view>
								</view>
							</template>
						</view>
					</view>
					<!-- 加载更多提示 -->
					<view class="load-more-container" v-if="currentProducts.length > 0">
						<!-- <text v-if="isLoadingProducts">正在加载更多商品...</text>
						<text v-else-if="hasMoreProducts">上拉加载更多</text> -->
					</view>
				</scroll-view>
			</view>
		</view>

		<!-- 规格选择弹窗 -->
		<view class="spec-modal" v-if="showSpecPopup" @click="hideSpecModal">
			<view class="spec-content" @click.stop>
				<view class="spec-header">
					<view class="product-info-modal">
						<image :src="selectedProduct.image" mode="aspectFill" class="product-image-modal"></image>
						<view class="product-detail-modal">
							<text class="product-title-modal">{{ selectedProduct.title }}</text>
							<text class="product-price-modal">{{ selectedSpecPrice !== null ? selectedSpecPrice : selectedProduct.price }}</text>
						</view>
					</view>
					<text class="close-btn" @click="hideSpecModal">×</text>
				</view>
				
				<view class="spec-divider"></view>
			
				
				<view class="spec-options">
					<view v-if="specsLoading" class="spec-loading">规格加载中...</view>
					<view v-else>
						<view v-if="specGroups.length > 0">
							<view class="spec-group" v-for="(group, gi) in specGroups" :key="gi">
								<text class="spec-label">{{ group.name }}</text>
								<view class="spec-items">
									<view
										v-for="(val, vi) in group.values"
										:key="vi"
										class="spec-item"
										:class="{ active: selectedSpecs[group.name] === val }"
										@click="selectSpecValue(group.name, val)"
									>
										{{ val }}
									</view>
								</view>
							</view>
						</view>
						<view v-else>
							<view class="spec-group">
								<text class="spec-label">颜色</text>
								<view class="spec-items">
									<view 
										v-for="(color, index) in colors" 
										:key="index"
										class="spec-item"
										:class="{ active: selectedColor === color }"
										@click="selectColor(color)"
									>
										{{ color }}
									</view>
								</view>
							</view>
							
							<view class="spec-group">
								<text class="spec-label">规格</text>
								<view class="spec-items">
									<view 
										v-for="(size, index) in sizes" 
										:key="index"
										class="spec-item"
										:class="{ active: selectedSize === size }"
										@click="selectSize(size)"
									>
										{{ size }}
									</view>
								</view>
							</view>
						</view>
					</view>
				</view>

					
				<view class="selected-specs" v-if="getSelectedSpecsText">
					已选规格：{{ getSelectedSpecsText }}
				</view>
				
				<view class="quantity-section">
					<text class="quantity-label">数量</text>
					<view class="quantity-control" :class="{ disabled: isGroupBuyingMode }">
						<image src="/static/icons/minus-circle-filled.svg" :class="['quantity-btn', { disabled: isGroupBuyingMode }]" @click="decreaseQuantity"></image>
						<text class="quantity-num">{{ isGroupBuyingMode ? 1 : quantity }}</text>
						<image src="/static/icons/add-circle.svg" :class="['quantity-btn', { disabled: isGroupBuyingMode }]" @click="increaseQuantity"></image>
					</view>
				</view>
				
				<view class="total-price">
					<text class="price-text">￥<text class="price-value">{{ parseFloat((selectedSpecPrice !== null ? selectedSpecPrice : selectedProduct.price) * quantity).toFixed(2) }}</text></text>
					<button class="add-cart-btn" @click.stop="isGroupBuyingMode ? goToGroupCheckout() : addToCart()">
						{{ isGroupBuyingMode ? '立即开团' : '加入购物车' }}
					</button>
				</view>
			</view>
		</view>

		<!-- 购物车抽屉弹窗 -->
		<view class="cart-drawer" v-if="showCartDrawer" @click="hideCartDrawer">
			<view class="cart-drawer-content" @click.stop>
				<view class="cart-drawer-header">
					<text class="cart-drawer-title">已选商品</text>
					<text class="cart-drawer-close" @click="hideCartDrawer">×</text>
				</view>
				<scroll-view scroll-y class="cart-items-scroll">
					<view class="cart-items-list">
						<view 
							v-for="(item, index) in cartItems" 
							:key="item.id"
							class="cart-item"
						>
							<image :src="item.image" mode="aspectFill" class="cart-item-image"></image>
							<view class="cart-item-info">
								<text class="cart-item-title">{{ item.title }}</text>
								<text class="cart-item-spec">{{ item.color }} {{ item.size }}</text>
								<text class="cart-item-price">¥{{ item.price }}</text>
							</view>
							<view class="cart-item-controls">
								<view class="cart-quantity-control">
									<image src="/static/icons/minus-circle-filled.svg" class="cart-quantity-btn" @click="decreaseCartQuantity(index)"></image>
									<text class="cart-quantity-num">{{ item.quantity }}</text>
									<image src="/static/icons/add-circle.svg" class="cart-quantity-btn" @click="increaseCartQuantity(index)"></image>
								</view>
								<!-- 删除按钮已移除，减少到 0 时自动删除 -->
							</view>
						</view>
					</view>
				</scroll-view>
			</view>
		</view>

		<!-- 底部购物车操作栏 -->
		<view class="bottom-cart-bar" @click="toggleCartDrawer" v-if="cartCount > 0">
			<view class="cart-icon">
				<image src="/static/icons/man2.png" mode="aspectFit" class="cart-icon-img"></image>
				<view class="cart-badge">{{ cartCount }}</view>
			</view>
			<view class="cart-info">
				<text class="cart-price">¥{{ totalPrice.toFixed(2) }}</text>
		</view>
			<view class="cart-action">
				<button class="cart-btn" @click.stop="goToCart">去结算</button>
			</view>
		</view>
		
		<!-- 空购物车状态的底部栏 -->
		<view class="bottom-cart-bar empty" v-if="cartCount === 0">
			<view class="cart-icon">
				<image src="/static/icons/man.png" mode="aspectFit" class="cart-icon-img"></image>
			</view>
			<view class="cart-empty-text">
				<text>添加喜欢的商品</text>
			</view>
		</view>

		<!-- 右侧悬浮“我的”按钮 -->
		<!-- 二维码预览弹窗（根内） -->
		<view v-if="showQrcodeModal" class="image-modal-overlay" @click="closeQrcodeModal">
			<view class="image-modal" @click.stop>
				<image :src="qrcodeUrl || '/static/icons/7.svg'" mode="widthFix" class="modal-image"></image>
				<view class="modal-actions">
					<button class="btn-cancel" @click.stop="closeQrcodeModal">取消</button>
					<button class="btn-save" @click.stop="saveQrcodeImage">保存</button>
				</view>
			</view>
		</view>

		<view
			class="floating-mine-btn"
			:style="{ top: floatBtnTop + 'px' }"
			@touchstart="onFloatTouchStart"
			@touchmove.stop.prevent="onFloatTouchMove"
			@touchend="onFloatTouchEnd"
			@click.stop="goToMine"
		>
			<image class="mine-icon" src="/static/icons/my.svg" mode="aspectFit"></image>
		</view>
	</view>

</template>

<script>
import LocationUtils from '../../utils/location.js'
import { storeApi, miniProgramApi } from '../../api/index.js'
import { judgeInsertShopCart, insertShopCart, insertUpdateShoppingCart, selectShoppingCart, deleteShoppingCart } from '../../api/cart.js'
import { API_CONFIG } from '../../config/index.js'

export default {
  data() {
    return {
			carouselList: [], // 轮播图列表（来自commodityList）
			searchKeyword: '',
			useSearchKeyword: false,
			currentCategoryIndex: 0,
			currentCategoryId: '', // 当前选中的分类ID
			qrcodeUrl: '', // 小程序码图片URL
			showQrcodeModal: false,
			showSpecPopup: false,
			showCartDrawer: false,
			selectedProduct: {},
			selectedColor: '',
			selectedSize: '',
			quantity: 1,
			colors: ['深空黑', '银色', '金色', '紫色'],
			sizes: ['128GB', '256GB', '512GB', '1TB'],
			cartItems: [], // 本地购物车数据
			isUpdatingCartItem: false, // 防止重复点击
			userLocation: null, // 用户位置信息
			shopId: '',
			// 动态规格
			specGroups: [],
			selectedSpecs: {},
			specsLoading: false,
			specsError: '',
			specOptionsMap: {}, // { specName: { id, price, inventory } }
			selectedSpecId: null,
			selectedSpecPrice: null,
			// 团购模式标识
      isGroupBuyingMode: false,
      loginRedirected: false,
			// 通知栏滚动相关
			noticeNeedsScroll: false, // 是否需要滚动
			noticeScrollDuration: 10, // 滚动动画时长(秒)
			// isLoadingProducts: false, // 商品列表加载状态（已统一到“分页相关”）
			// currentPage: 0, // 当前页码（已统一到“分页相关”）
			// pageSize: 20, // 每页数量（已统一到“分页相关”）
			// hasMoreProducts: true, // 是否还有更多商品（已统一到“分页相关”）
			shopInfo: {
				name: '精品数码旗舰店',
				score: 4.8,
				sales: 12000,
				avatar: '/static/temp/shop-avatar.jpg',
				background: '/static/temp/shop-bg.jpg',
				// 接口数据字段
				fansTotal: 0,
				orderTotal: 0,
				seeTotal: 0,
				evaluateTotal: 0,
				evaluateStatus: 0,
				evaluateImage: '',
				storeIntroduce: '',
				distance: '',
				address: '',
				salePolicy: '',
				isFollow: false,
				huanxinName: '',
				huanXinHead: '',
				storeTel: '',
				shareUrl: '',
				shareTitle: '',
				shareContent: '',
				type: '',
				isUp: '',
				hasCart: 0,
				hasRest: 0,
				storeAdverDesc: '',
				advertiseImg: '',
				otherImg: '',
				firstAdverImg: '',
				secondAdverImg: '',
				serviceImg: ''
  },
			storeCenterInfo: {
				bannerList: [],
				newGoodList: [],
				promotionGoodList: [],
				recommendedGoodList: []
			},
			categories: [], // 分类列表将从接口获取
			productsList: [
				{
					id: 1,
					title: 'iPhone 15 Pro Max 256GB 深空黑色',
					price: 9999,
					originalPrice: 10999,
					image: '/static/temp/phone1.jpg',
					sales: 1588,
					tag: '热销',
					categoryId: 1
				},
				{
					id: 2,
					title: '华为 Mate60 Pro 12GB+512GB',
					price: 6999,
					originalPrice: 7999,
					image: '/static/temp/phone2.jpg',
					sales: 999,
					tag: '新品',
					categoryId: 1
				},
				{
					id: 3,
					title: 'MacBook Pro 14英寸 M3芯片',
					price: 14999,
					originalPrice: 16999,
					image: '/static/temp/laptop1.jpg',
					sales: 566,
					tag: '推荐',
					categoryId: 2
				},
				{
					id: 4,
					title: 'Apple Watch Series 9 GPS版',
					price: 2999,
					originalPrice: 3199,
					image: '/static/temp/watch1.jpg',
					sales: 1288,
					tag: '热销',
					categoryId: 3
				},
				{
					id: 5,
					title: 'AirPods Pro 第2代 无线耳机',
					price: 1899,
					originalPrice: 2099,
					image: '/static/temp/airpods1.jpg',
					sales: 2566,
					tag: '爆款',
					categoryId: 4
				},
				{
					id: 6,
					title: 'PlayStation 5 游戏主机',
					price: 3899,
					originalPrice: 4199,
					image: '/static/temp/ps5.jpg',
					sales: 688,
					tag: '限量',
					categoryId: 5
				}
			],
			// 接口数据字段
			newGoodList: [],
			promotionGoodList: [],
			recommendedGoodList: [],
			activityList: [],
			// 分页相关
			currentPage: 1, // 当前页码，从1开始
			pageSize: 10, // 每页数量，设置为10
			hasMoreProducts: true, // 是否还有更多商品
			isLoadingProducts: false, // 是否正在加载商品
			// 悬浮按钮相关
			floatBtnTop: 360, // 按钮距离页面顶部位置（px）
			floatBtnSize: 56, // 按钮尺寸（px）
			windowHeight: 667, // 屏幕高度（用于约束拖动范围）
			isDraggingFloat: false,
			dragStartY: 0,
			dragStartTop: 0,
			dragMoved: false,
		}
	},
	computed: {
		currentProducts() {
			// 优先使用通过分类接口加载的商品列表（recommendedGoodList）
			// 这个列表是通过loadCategoryCommodityList方法加载的分类商品数据
			if (this.recommendedGoodList && this.recommendedGoodList.length > 0) {
				// 调试：检查团购商品的gbOrderList
				this.recommendedGoodList.forEach((item, index) => {
					if (item.isGroupBuying == 1) {
						console.log(`团购商品${index}:`, {
							title: item.title || item.commodityName,
							gbOrderList: item.gbOrderList,
							gbOrderListLength: item.gbOrderList ? item.gbOrderList.length : 0
						});
					}
				});
				return this.recommendedGoodList;
			}
			
			// 如果分类商品列表为空，则显示从商铺中心接口获取的数据
			const allProducts = [
				...this.newGoodList,
				...this.promotionGoodList,
				...this.recommendedGoodList
			];
			
			// 如果没有API数据，使用默认商品列表
			const products = allProducts;
			
			// 如果选择了"全部"分类或没有分类ID，显示所有商品
			if (!this.currentCategoryId || this.currentCategoryId === '') {
				return products;
			}
			
			// TODO: 根据分类ID筛选商品
			// 这里需要商品数据中包含categoryId字段才能筛选
			// return products.filter(item => item.categoryId === this.currentCategoryId);
			
			return products;
		},
		cartCount() {
			return this.cartItems.reduce((total, item) => total + item.quantity, 0);
		},
		totalPrice() {
			return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
		},
		getSelectedSpecsText() {
			const selectedSpecs = [];
			for (const key in this.selectedSpecs) {
				if (this.selectedSpecs[key]) {
					selectedSpecs.push(this.selectedSpecs[key]);
				}
			}
			return selectedSpecs.join('、');
		}
	},
	onLoad(option) {
		// 处理微信小程序扫码进入的scene参数
		let shopId = this.handleQRCodeScene(option);

		// 如果没有从scene获取到shopId,则从其他参数获取
		if (!shopId) {
            shopId = option.shopId || option.sellerId || '1087651962821939200';
		}

		this.shopId = shopId;
		console.log('商铺ID:', this.shopId);

		if (this.shopId) {
			this.loadShopData(this.shopId);
			// 拉取商铺小程序码
			this.loadShopQrcode();
		}
		// 加载本地购物车数据
		this.loadCartData();
		// 同步服务端购物车数据
		this.loadServerCart();
		// 申请定位权限并获取位置
		this.requestLocationPermission();
		// 加载默认商品列表（全部分类）
		this.loadCategoryCommodityList('', 1, null, false);

		// 添加团购测试数据
		this.addGroupBuyingTestData();

		// 初始化悬浮按钮位置与屏幕高度
		try {
			const sysInfo = (uni.getSystemInfoSync && uni.getSystemInfoSync()) || null;
			if (sysInfo && sysInfo.windowHeight) {
				this.windowHeight = sysInfo.windowHeight;
			}
			const savedTop = uni.getStorageSync('mineFloatTop');
			if (typeof savedTop === 'number') {
				this.floatBtnTop = this.clampFloatTop(savedTop);
			} else {
				this.floatBtnTop = this.clampFloatTop(this.floatBtnTop);
			}
		} catch (e) {
			this.floatBtnTop = this.clampFloatTop(this.floatBtnTop);
		}
	},
	onShow() {
		// 页面展示时刷新服务端购物车，确保数量一致
		this.loadServerCart();
		// 检查通知栏文本是否需要滚动
		this.checkNoticeScrollNeeded();
	},
	onPullDownRefresh() {
		this.loadShopData();
		setTimeout(() => {
			uni.stopPullDownRefresh();
		}, 1000);
	},
		methods: {
		// 轮播图点击 - 跳转商品详情
		onCarouselItemClick(item) {
			if (item.isVideo && item.playing) return;
			uni.navigateTo({
				url: `/pages/product/product?id=${item.id}`
			});
		},
		// 播放视频
		playVideo(index, item) {
			this.$set(item, 'playing', true);
			const videoContext = uni.createVideoContext('carousel-video-' + index, this);
			videoContext && videoContext.play();
		},
		// 检查通知栏文本是否需要滚动
		checkNoticeScrollNeeded() {
			const noticeText = this.shopInfo.storeIntroduce || this.shopInfo.storeAdverDesc || '';
			if (!noticeText) {
				this.noticeNeedsScroll = false;
				return;
			}

			// 容器高度为 128rpx，行高为 40rpx，可以显示约 3 行
			// 估算文字行数：每行约能容纳的字符数（容器宽度约 600rpx，字体 24rpx）
			const containerWidth = 600; // rpx
			const fontSize = 24; // rpx
			const charsPerLine = Math.floor(containerWidth / fontSize);
			const estimatedLines = Math.ceil(noticeText.length / charsPerLine);

			// 如果估算超过 3 行，启用滚动
			if (estimatedLines > 3) {
				this.noticeNeedsScroll = true;
				// 根据文字长度动态计算滚动时长（每30个字1秒，最少15秒）
				this.noticeScrollDuration = Math.max(15, noticeText.length / 30);
			} else {
				this.noticeNeedsScroll = false;
			}
		},

		openQrcodeModal() {
			if (!this.qrcodeUrl) {
				uni.showToast({ title: '暂无可预览图片', icon: 'none' });
				return;
			}
			this.showQrcodeModal = true;
		},
		closeQrcodeModal() {
			this.showQrcodeModal = false;
		},
		saveQrcodeImage() {
			const src = this.qrcodeUrl;
			if (!src) { uni.showToast({ title: '暂无图片', icon: 'none' }); return; }

			// 验证图片URL是否有效
			if (!src.startsWith('data:image/') && !src.startsWith('http://') && !src.startsWith('https://') && !src.startsWith('/static/')) {
				uni.showToast({ title: '图片格式无效', icon: 'none' });
				return;
			}

			// #ifdef MP-WEIXIN
			try {
				const save = (filePath) => {
					wx.saveImageToPhotosAlbum({
						filePath,
						success: () => { uni.showToast({ title: '已保存至相册', icon: 'success' }); this.closeQrcodeModal(); },
						fail: (err) => {
							if (err && err.errMsg && err.errMsg.includes('auth deny')) {
								wx.openSetting({});
							}
							uni.showToast({ title: '保存失败', icon: 'none' });
						}
					});
				};
				if (src.startsWith('data:image/')) {
					const base64 = src.split(',')[1] || '';
					const fsm = wx.getFileSystemManager();
					const filePath = `${wx.env.USER_DATA_PATH}/qrcode_${Date.now()}.png`;
					fsm.writeFile({ filePath, data: base64, encoding: 'base64', success: () => save(filePath), fail: () => uni.showToast({ title: '保存失败', icon: 'none' }) });
				} else {
					wx.downloadFile({ url: src, success: (res) => { if (res.tempFilePath) save(res.tempFilePath); else uni.showToast({ title: '保存失败', icon: 'none' }); }, fail: () => uni.showToast({ title: '保存失败', icon: 'none' }) });
				}
			} catch (e) { uni.showToast({ title: '保存失败', icon: 'none' }); }
			// #endif
			// #ifndef MP-WEIXIN
			try {
				if (typeof document !== 'undefined') {
					const a = document.createElement('a');
					a.href = src; a.download = 'qrcode.png'; a.click();
					this.closeQrcodeModal();
				} else {
					uni.showToast({ title: '长按图片保存', icon: 'none' });
				}
			} catch (_) { uni.showToast({ title: '长按图片保存', icon: 'none' }); }
			// #endif
		},
		handleQrcodeImageError() {
			console.error('二维码图片加载失败');
			uni.showToast({
				title: '图片加载失败',
				icon: 'none',
				duration: 2000
			});
			// 设置默认图标
			this.qrcodeUrl = '/static/icons/7.svg';
		},
		callShopPhone() {
			const tel = this.shopInfo && (this.shopInfo.storeTel || this.shopInfo.phone || this.shopInfo.shopTel);
			if (!tel) { uni.showToast({ title: '暂无商铺电话', icon: 'none' }); return; }
			uni.makePhoneCall({ phoneNumber: String(tel) });
		},
		// 获取店铺小程序码并展示
		async loadShopQrcode() {
			try {
				if (!this.shopId) return;
				// 根据配置环境设置小程序版本：test->trial, production->release
				const envVersion = API_CONFIG.CURRENT_ENV === 'test' ? 'trial' : 'release';
				const payload = {
					scene: String(this.shopId),
					page: 'pages/index/index',
					check_path: false,
					env_version: envVersion,
					width: 280,
					auto_color: false,
					is_hyaline: false
				};

				// 调用API获取小程序码（后端返回文件流，API已转换为base64 data URL）
				const base64DataUrl = await miniProgramApi.getWxacodeUnlimit(payload);

				// 直接使用返回的data URL设置图片
				if (base64DataUrl && base64DataUrl.startsWith('data:image/')) {
					this.qrcodeUrl = base64DataUrl;
					console.log('小程序码加载成功');
				} else {
					console.error('小程序码格式错误:', base64DataUrl);
				}
			} catch (err) {
				console.error('获取小程序码失败:', err);
				// 设置默认图标
				this.qrcodeUrl = '/static/icons/7.svg';
			}
		},
		// 处理微信小程序扫码进入的scene参数
		handleQRCodeScene(options) {
			// 获取scene参数
			let scene = options.scene || options.q || '';

			console.log('shop页面接收到的参数:', options);
			console.log('scene原始值:', scene);

			if (!scene) {
				console.log('未检测到scene参数');
								return null;
			}

			// scene参数需要进行解码
			// 微信小程序通过二维码进入时，scene会被URL编码
			try {
				// 尝试解码scene参数
				scene = decodeURIComponent(scene);
				console.log('解码后的scene:', scene);

				// 处理不同格式的scene参数
				let shopId = '';
				let tableNumber = ''; // 桌号备用

				// 检查是否是URL格式，如 https://mdcwin.com/html/mpcode/dev/986187652866904064_2
				const urlPattern = /https?:\/\/.*\/(\d+)_(\d+)$/;
					const urlMatch = scene.match(urlPattern);
					
					if (urlMatch) {
						// 从URL中提取shopId和桌号
						shopId = urlMatch[1];
						tableNumber = urlMatch[2];
						console.log('从URL解析出的shopId:', shopId, '桌号:', tableNumber);
						
						// 将桌号存储到data中备用
						this.tableNumber = tableNumber;
						// 同时保存到本地存储中，确保本次session可用
						uni.setStorageSync('tableNumber', tableNumber);
					} else if (scene.includes('=')) {
						// 格式: shopId=123456
						const params = scene.split('&');
						for (const param of params) {
							const [key, value] = param.split('=');
							if (key === 'shopId') {
								shopId = value;
								break;
							}
						}
						// 清除桌号信息
						uni.removeStorageSync('tableNumber');
					} else {
						// 直接使用scene作为shopId
						shopId = scene;
						// 清除桌号信息
						uni.removeStorageSync('tableNumber');
					}

					console.log('从scene解析出的shopId:', shopId);

					if (shopId) {
						uni.showToast({
							title: '正在加载店铺',
							icon: 'loading',
							duration: 1500
						});
						return shopId;
					}
				} catch (error) {
					console.error('解析scene参数失败:', error);
					uni.showToast({
						title: '二维码参数解析失败',
						icon: 'none'
					});
				}

				return null;
		},

	
		
		// 获取用户位置
		getUserLocation() {
			uni.getLocation({
				type: 'wgs84',
				success: (res) => {
					this.userLocation = {
						latitude: res.latitude,
						longitude: res.longitude
					};
					console.log('用户位置:', this.userLocation);
				},
				fail: (err) => {
					console.warn('获取位置失败:', err);
					// 使用默认位置
					this.userLocation = {
						latitude: 30.29187774658203,
						longitude: 120.08363342285156
					};
				}
			});
		},
		
		// 加载店铺数据
		async loadShopData(shopId) {
		
			
			console.log('开始并发加载店铺数据，shopId:', shopId);
			const startTime = Date.now();
			
			// 使用Promise.allSettled来避免单个接口失败导致全部失败
			const promises = [
				this.loadStoreBaseInfo().catch(err => ({ error: err, type: 'baseInfo' })),
				this.loadStoreCenterInfo().catch(err => ({ error: err, type: 'centerInfo' })),
				this.loadCategoryList().catch(err => ({ error: err, type: 'categoryList' }))
			];
			
			try {
				console.log('发起并发请求，数量:', promises.length);
				const results = await Promise.allSettled(promises);
				const endTime = Date.now();
				console.log(`并发请求完成，耗时: ${endTime - startTime}ms`);
				
				// 检查哪些接口成功了
				let successCount = 0;
				let errorMessages = [];
				
				results.forEach((result, index) => {
					const apiNames = ['商铺基础信息', '商铺中心信息', '分类列表'];
					console.log(`接口 ${apiNames[index]} 结果:`, result);
					
					if (result.status === 'fulfilled' && !result.value?.error) {
						successCount++;
						console.log(`✓ ${apiNames[index]} 加载成功`);
					} else {
						const error = result.status === 'rejected' ? result.reason : result.value.error;
						console.error(`✗ ${apiNames[index]} 加载失败:`, error);
						errorMessages.push(apiNames[index]);
					}
				});
				
				console.log(`接口调用统计: 成功 ${successCount}/3, 失败接口: ${errorMessages.join('、')}`);
				
				// 根据成功情况显示不同提示
				if (successCount === 3) {
					uni.showToast({
						title: '商铺数据加载成功',
						icon: 'success'
					});
				} else if (successCount > 0) {
					uni.showToast({
						title: `部分数据加载成功(${errorMessages.join('、')}加载失败)`,
						icon: 'none',
						duration: 3000
					});
				} else {
					uni.showToast({
						title: '数据加载失败，显示默认数据',
						icon: 'none'
					});
				}

				// 检查通知栏是否需要滚动
				this.checkNoticeScrollNeeded();
			} catch (error) {
				console.error('加载商铺数据出现未知错误:', error);
				uni.showToast({
					title: '加载失败，显示默认数据',
					icon: 'none'
				});
			}
		},
		
		// 加载商铺基础信息
		async loadStoreBaseInfo() {
			try {
				const requestData = {
					sellerId: this.shopId,
					latitude: this.userLocation?.latitude || '30.29187774658203',
					longitude: this.userLocation?.longitude || '120.08363342285156',
					userId: '1098828115548966912' // 这里应该从用户信息中获取
				};
				
				console.log('请求商铺基础信息:', requestData);
				
				const result = await storeApi.getStoreBaseInfo(requestData);
				console.log('商铺基础信息响应:', result);
				
				if (result && result.head && result.head.respCode === '0000000') {
					const data = result.body.data;
					
					// 更新商铺基础信息
					this.shopInfo = {
						...this.shopInfo,
						name: data.storeName || this.shopInfo.name,
						avatar: data.logoImg || this.shopInfo.avatar,
						fansTotal: data.fansTotal || 0,
						orderTotal: data.orderTotal || 0,
						seeTotal: data.seeTotal || 0,
						evaluateTotal: data.evaluateTotal || 0,
						evaluateStatus: data.evaluateStatus || 0,
						evaluateImage: data.evaluateImage || '',
						storeIntroduce: data.storeIntroduce || '',
						distance: data.distance || '',
						address: data.address || '',
						salePolicy: data.salePolicy || '',
						isFollow: data.isFollow || false,
						huanxinName: data.huanxinName || '',
						huanXinHead: data.huanXinHead || '',
						storeTel: data.storeTel || '',
						shareUrl: data.shareUrl || '',
						shareTitle: data.shareTitle || '',
						shareContent: data.shareContent || '',
						type: data.type || '',
						isUp: data.isUp || '',
						hasCart: data.hasCart || 0,
						hasRest: data.hasRest || 0
					};
					
					// 处理商品列表
					if (data.commodityList && data.commodityList.length > 0) {
						const commodityList = this.formatProductList(data.commodityList);
						// 将商品添加到推荐列表中
						// 初始化不在此处覆盖商品列表，统一由分类接口（全部）填充

						// 设置轮播图数据
						this.carouselList = data.commodityList.map(item => {
							const isVideo = item.fileType === 1 || /\.(mp4|mov|avi|wmv|flv|webm)$/i.test(item.fileUrl);
							return {
								...item,
								isVideo,
								playing: false
							};
						});
					}
				}
			} catch (error) {
				console.error('加载商铺基础信息失败:', error);
				// 返回错误对象供并发处理逻辑使用
				return { error, type: 'loadStoreBaseInfo' };
			}
		},
		
		// 加载商铺中心信息
		async loadStoreCenterInfo() {
			try {
				// 从Vuex中获取用户ID
				const userId = this.$store.state.userInfo.id || this.$store.state.userInfo.userId || '1098828115548966912';
				
				const requestData = {
					storeId: this.shopId,
					userId: userId
				};
				
				console.log('请求商铺中心信息:', requestData);
				
				const result = await storeApi.getStoreCenterInfo(requestData);
				console.log('商铺中心信息响应:', result);
				
				if (result && result.head && result.head.respCode === '0000000') {
					const infoList = result.body.infoList;
					
					// 更新商铺中心信息
					this.shopInfo = {
						...this.shopInfo,
						storeAdverDesc: infoList.storeAdverDesc || '',
						advertiseImg: infoList.advertiseImg || '',
						otherImg: infoList.otherImg || '',
						firstAdverImg: infoList.firstAdverImg || '',
						secondAdverImg: infoList.secondAdverImg || '',
						serviceImg: infoList.serviceImg || ''
					};
					
					// 更新商品列表
				this.newGoodList = this.formatProductList(infoList.newGoodList || []);
				this.promotionGoodList = this.formatProductList(infoList.promotionGoodList || []);
				this.recommendedGoodList= this.formatProductList(infoList.recommendedGoodList || []);
				this.activityList = infoList.activityList || [];
				
				// 更新storeCenterInfo数据
				this.storeCenterInfo = {
					bannerList: infoList.bannerList || [infoList.firstAdverImg, infoList.secondAdverImg, infoList.advertiseImg].filter(Boolean),
					newGoodList: this.newGoodList,
					promotionGoodList: this.promotionGoodList,
					recommendedGoodList: this.recommendedGoodList
				};
				
				// 更新Vuex中的商铺中心数据
				await this.$store.dispatch('updateStoreCenterData', {
					responseData: result.body,
					storeId: this.shopId
				});
				}
			} catch (error) {
				console.error('加载商铺中心信息失败:', error);
				// 返回错误对象供并发处理逻辑使用
				return { error, type: 'loadStoreCenterInfo' };
			}
		},
		
		// 格式化商品列表数据
		formatProductList(list) {
			return list.map(item => ({
				id: item.id,
				title: item.commodityName,
				price: parseFloat((item.price || '0').toString().replace('¥', '')),
				originalPrice: item.originalPrice ? parseFloat(item.originalPrice.toString().replace('¥', '')) : null,
				image: item.fileUrl,
				sales: item.sales || 0,
				tag: item.hasShop === 1 ? '已加购物车' : '',
				categoryId: 1,
				specs: ['默认规格'], // 默认规格
				promotionType: item.promotionType || 0,
				isPromotion: item.isPromotion || 0,
				promotionPrice: item.promotionPrice || '',
				// 团购相关参数
				isGroupBuying: item.isGroupBuying || 0,
				groupBuying: item.groupBuying || null,
				gbOrderList: item.gbOrderList || [],
				hasshop: item.hasShop || 0
			}));
		},
		
		// 格式化数字显示
		formatNumber(num) {
			if (!num) return '0';
			if (num >= 10000) {
				return (num / 10000).toFixed(1) + '万';
			}
			return num.toString();
		},
		
		// 切换分类
		switchCategory(index) {
			this.currentCategoryIndex = index;
			const category = this.categories[index];
			this.currentCategoryId = category?.id || '';
			this.useSearchKeyword = false;
			console.log('切换到分类:', category?.categoryName, 'ID:', this.currentCategoryId);
			
			// 调用商品列表接口获取该分类下的商品

				this.loadCategoryCommodityList(this.currentCategoryId);
		},
		
		// 加载分类列表
		async loadCategoryList() {
			
			
			try {
				const requestData = {
					cateType: '1', // 传1获取全部分类
					sellerId: this.shopId
				};
				
				console.log('请求商铺分类列表:', requestData);
				
				const result = await storeApi.getStoreCategoryList(requestData);
				console.log('商铺分类列表响应:', result);
				
				if (result && result.head && result.head.respCode === '0000000') {
					const data = result.body;
					
					// 处理分类列表
					if (data.list && data.list.length > 0) {
						this.categories = data.list.map(item => ({
							id: item.id || '',
							categoryName: item.categoryName || '未命名',
							sortNumber: item.sortNumber || 0
						}));
						
						// 按sortNumber排序
						this.categories.sort((a, b) => a.sortNumber - b.sortNumber);

						console.log('更新分类列表:', this.categories);

						// 自动选中第一个分类并请求对应商品列表
						if (this.categories.length > 0) {
							this.currentCategoryIndex = 0;
							const firstCategory = this.categories[0];
							this.currentCategoryId = firstCategory?.id || '';
							console.log('自动选中第一个分类:', firstCategory?.categoryName, 'ID:', this.currentCategoryId);

							// 重置加载状态，确保可以加载商品
							this.isLoadingProducts = false;
							// 请求第一个分类的商品列表
							this.loadCategoryCommodityList(this.currentCategoryId);
						}
					}
				}
			} catch (error) {
				console.error('加载分类列表失败:', error);
				// 失败时使用默认分类
				this.categories = [
					{ id: '', categoryName: '全部', sortNumber: 0 },
					{ id: '1', categoryName: '热销', sortNumber: 1 },
					{ id: '2', categoryName: '新品', sortNumber: 2 }
				];

				// 自动选中第一个分类并请求对应商品列表
				if (this.categories.length > 0) {
					this.currentCategoryIndex = 0;
					const firstCategory = this.categories[0];
					this.currentCategoryId = firstCategory?.id || '';
					console.log('自动选中错误后默认第一个分类:', firstCategory?.categoryName, 'ID:', this.currentCategoryId);

					// 重置加载状态，确保可以加载商品
					this.isLoadingProducts = false;
					// 请求第一个分类的商品列表
					this.loadCategoryCommodityList(this.currentCategoryId);
				}

				// 返回错误对象供并发处理逻辑使用
				return { error, type: 'loadCategoryList' };
			}
		},
		
		// 加载分类商品列表
		async loadCategoryCommodityList(commodityCategoryThrId, page = 1, pageSize = null, isLoadMore = false) {
			// 允许未登录也加载商品（使用默认 userId），避免触底分页被拦截
		
			// 防止重复加载
			if (this.isLoadingProducts) {
				console.log('正在加载商品，请稍候...');
				return;
			}
			
			this.isLoadingProducts = true;
			
			try {
				// 获取用户ID，这里需要从实际的用户信息中获取
				const userId = uni.getStorageSync('userId') || '1098828115548966912';
				
				// 如果是新的分类切换，重置页码
				if (!isLoadMore) {
					this.currentPage = 1;
					this.hasMoreProducts = true;
				}
				
				// 确定搜索类型: 1-全部商品 2-促销商品 3-新品上市 4-团购
				let searchType = '1'; // 默认为全部商品
				// 根据当前选中的分类名称确定搜索类型
				console.log('分类匹配调试信息:', {
					currentCategoryIndex: this.currentCategoryIndex,
					categoriesLength: this.categories.length,
					categories: this.categories
				});

				if (this.currentCategoryIndex >= 0 && this.categories.length > 0) {
					const currentCategory = this.categories[this.currentCategoryIndex];
					const categoryName = currentCategory?.categoryName || '';

					console.log('当前分类详情:', {
						currentCategory,
						categoryName,
						originalSearchType: searchType
					});

					// 根据分类名称匹配搜索类型
					switch (categoryName) {
						case '团购':
							searchType = '4'; // 团购
							break;
						case '促销':
							searchType = '2'; // 促销商品
							break;
						case '新品上市':
						case '新品':
							searchType = '3'; // 新品上市
							break;
						case '全部':
						default:
							searchType = '1'; // 全部商品
							break;
					}

					console.log('分类名称匹配结果:', {
						categoryName,
						finalSearchType: searchType
					});
				}
				
				const requestData = {
					userId: userId,
					sellerId: this.shopId,
					searchType: searchType, // 搜索类型，1-全部商品 2-促销商品 3-新品上市 4-团购
					commodityQuery: this.searchKeyword || '', // 商品查询关键词
					offset: page !== null ? page : this.currentPage, // 页码，从1开始
					limit: pageSize || this.pageSize, // 每页数量
					commodityCategoryThrId: commodityCategoryThrId || '' // 分类ID
				};
				
				console.log('请求分类商品列表:', requestData);
				
				requestData.commodityQuery = this.useSearchKeyword ? (this.searchKeyword || '') : '';
				const result = await storeApi.getStoreCommodityList(requestData);
				console.log('分类商品列表响应:', result);
				
				if (result && result.head && result.head.respCode === '0000000') {
					const data = result.body;
					
					// 处理商品列表数据
					if (data.list && data.list.length > 0) {
						const formattedProducts = this.formatCommodityList(data.list);
						
						if (isLoadMore) {
							// 加载更多，追加到现有列表
							this.recommendedGoodList = [...this.recommendedGoodList, ...formattedProducts];
						} else {
							// 新加载，替换现有列表
							this.recommendedGoodList = formattedProducts;
						}
						
						// 更新分页状态
						this.hasMoreProducts = data.list.length >= this.pageSize;
						if (this.hasMoreProducts) {
							this.currentPage++;
						}
						
						console.log('更新商品列表成功，商品数量:', formattedProducts.length);
				
					} else {
						// 没有商品数据
						if (!isLoadMore) {
							this.recommendedGoodList = [];
							uni.showToast({
								title: '该分类暂无商品',
								icon: 'none',
								duration: 1500
							});
						} else {
							this.hasMoreProducts = false;
							uni.showToast({
								title: '没有更多商品了',
								icon: 'none',
								duration: 1000
							});
						}
					}
				} else {
					console.error('获取商品列表失败:', result);
					uni.showToast({
						title: '获取商品列表失败',
						icon: 'none'
					});
				}
			} catch (error) {
				console.error('加载分类商品列表失败:', error);
				uni.showToast({
					title: '网络错误，请重试',
					icon: 'none'
				});
			} finally {
				this.isLoadingProducts = false;
			}
		},
		
		// 格式化商品列表数据（专门用于getStroreCommodityList接口返回的数据）
		formatCommodityList(list) {
			return list.map(item => ({
				id: item.id || item.commodityId,
				title: item.commodityName || item.name,
				price: parseFloat((item.price || item.salePrice || '0').toString().replace('¥', '')),
				originalPrice: item.originalPrice ? parseFloat(item.originalPrice.toString().replace('¥', '')) : null,
				image: item.fileUrl || item.imageUrl || item.commodityImg,
				sales: item.sales || item.saleCount || 0,
				tag: this.getCommodityTag(item),
				categoryId: item.commodityCategoryThrId || item.categoryId,
				specs: item.specs || ['默认规格'],
				promotionType: item.promotionType || 0,
				isPromotion: item.isPromotion || 0,
				promotionPrice: item.promotionPrice || '',
				stock: item.stock || item.commodityStock || 0,
				description: item.description || item.commodityDesc || '',
				// in-cart 标记（hasshop 表示已在购物车）
				hasshop: item.hasshop !== undefined ? item.hasshop : item.hasShop,
				inCart: (item.hasshop === 1 || item.hasShop === 1),
				// 团购相关参数
				isGroupBuying: item.isGroupBuying || 0,
				groupBuying: item.groupBuying || null,
				gbOrderList: item.gbOrderList || []
			}));
		},
		
		// 获取商品标签
		getCommodityTag(item) {
			if (item.isPromotion === 1) {
				return '促销';
			}
			if (item.isNew === 1) {
				return '新品';
			}
			if (item.isHot === 1) {
				return '热销';
			}
			if (item.stock > 0 || item.commodityStock > 0) {
				return '有库存';
			}
		},
		
		// 加载更多商品
		loadMoreProducts() {
			if (!this.hasMoreProducts || this.isLoadingProducts) {
				return;
			}
			this.loadCategoryCommodityList(this.currentCategoryId, this.currentPage, this.pageSize, true);
		},
		
		// 搜索商品
		searchProducts() {
			if (!this.searchKeyword.trim()) {
				// 如果搜索关键词为空，加载当前分类的所有商品
			this.useSearchKeyword = false;

			this.loadCategoryCommodityList(this.currentCategoryId);
				return;
			}
			
			// 使用搜索关键词调用商品列表接口
			this.useSearchKeyword = true;
			this.loadCategoryCommodityList(this.currentCategoryId);
		},
		
		// 跳转商品详情
		goToProduct(item) {
			uni.navigateTo({
				url: `/pages/product/product?id=${item.id}`
			});
		},
		
		// 显示规格选择弹窗（改为先拉取规格再展示）
		async showSpecModal(product) {
			this.selectedProduct = product;
			this.quantity = 1;
			this.specGroups = [];
			this.selectedSpecs = {};
			this.specsError = '';
			this.specsLoading = true;
			this.showSpecPopup = false; // 仅在需要选择规格时弹出
			// 确保非团购商品时重置团购模式标识
			if (!product.isGroupBuying || product.isGroupBuying != 1) {
				this.isGroupBuyingMode = false;
			}
			// 兼容：未返回规格时使用默认本地选项
			this.selectedColor = this.colors[0];
			this.selectedSize = this.sizes[0];

			try {
				let body = {};
				let hasSpec = false;
				let resp = null; // 初始化 resp 变量

				if (this.isGroupBuyingMode) {
					// 团购模式：使用前面已经获取的商品详情数据
					console.log('团购模式，使用已获取的商品详情数据', product);
					console.log('product.specList:', product.specList);

					// 从 product 对象中获取已经获取的详情数据
					if (product.specList && Array.isArray(product.specList) && product.specList.length > 0) {
						console.log('找到团购商品规格数据:', product.specList);
						const specList = product.specList;
						this.specOptionsMap = {};
						specList.forEach(s => {
							this.specOptionsMap[s.specName] = {
								id: s.id,
								price: parseFloat((s.specPrice || '0').toString()),
								inventory: Number(s.specInventory || 0)
							};
						});
						this.specGroups = [{ name: '选择规格', values: specList.map(s => s.specName) }];
						// 默认选中第一个
						const first = specList[0];
						this.$set(this.selectedSpecs, '选择规格', first.specName);
						this.selectedSpecId = first.id;
						this.selectedSpecPrice = (first.specPrice !== undefined && first.specPrice !== null) ? parseFloat(first.specPrice.toString()) : null;
						hasSpec = true;
						console.log('团购商品有规格，hasSpec =', hasSpec);
					} else {
						console.log('团购商品无规格或specList为空');
					}
					// 模拟 resp 结构以保持后续逻辑一致
					resp = { head: { respCode: '0000000' }, body: product };
					body = resp.body;
				} else {
					// 普通商品使用原有逻辑
					const userId = uni.getStorageSync('userId') || '1098828115548966912';
					const requestData = {
						userId,
						id: product.id || product.commodityId
					};
					resp = await judgeInsertShopCart(requestData);
					if (resp && resp.head && resp.head.respCode === '0000000') {
						body = (resp.body && (resp.body.data || resp.body)) || {};
					}
				}

				// 如果不是团购模式，继续原有处理逻辑
				if (!this.isGroupBuyingMode && !hasSpec) {
					// 优先处理特定结构：body.specs 为选项列表
					if (Array.isArray(body.specs) && body.specs.length > 0) {
						const opts = body.specs;
						this.specOptionsMap = {};
						opts.forEach(s => {
							this.specOptionsMap[s.specName] = {
								id: s.id,
								price: parseFloat((s.specPrice || '0').toString()),
								inventory: Number(s.specInventory || 0)
							};
						});
						this.specGroups = [{ name: '选择规格', values: opts.map(s => s.specName) }];
						// 默认选中第一个
						const first = opts[0];
						this.$set(this.selectedSpecs, '选择规格', first.specName);
						this.selectedSpecId = first.id;
						this.selectedSpecPrice = (first.specPrice !== undefined && first.specPrice !== null) ? parseFloat(first.specPrice.toString()) : null;
						hasSpec = true;
					} else {
						// 兼容其他结构
						const groups = this.extractSpecGroups(body) || [];
						if (groups.length > 0) {
							this.specGroups = groups;
							groups.forEach(g => {
								if (g.values && g.values.length > 0) this.$set(this.selectedSpecs, g.name, g.values[0]);
							});
							hasSpec = true;
						}
					}

					// 合并 goodsParam 参数到规格分组，供选择与传参（不默认选中）
					if (Array.isArray(body.goodsParam) && body.goodsParam.length > 0) {
						const merged = (this.specGroups && this.specGroups.length > 0) ? this.specGroups.slice() : [];
						body.goodsParam.forEach(p => {
							const name = p.paramName || '参数';
							const values = Array.isArray(p.paramContent) ? p.paramContent : [];
							if (values.length > 0) {
								merged.push({ name, values });
								// 不默认设置 this.selectedSpecs[name]
								hasSpec = true;
							}
						});
						this.specGroups = merged;
					}
				}

				// 最终判断逻辑
				console.log('最终判断 hasSpec =', hasSpec, 'isGroupBuyingMode =', this.isGroupBuyingMode);

				if (resp && resp.head && resp.head.respCode === '0000000') {
					if (hasSpec) {
						console.log('显示规格弹窗');
						this.showSpecPopup = true;
					} else {
						// 无需选择规格
						if (this.isGroupBuyingMode) {
							// 团购模式：直接跳转到结算页面
							console.log('团购商品无规格，直接跳转结算');
							this.quantity = 1;
							this.goToGroupCheckout();
						} else {
							// 普通商品：加入购物车
							await this.insertCartWithoutSpec();
						}
					}
				} else {
					this.specsError = (resp && resp.head && resp.head.respContent) || '规格加载失败';
				}
			} catch (e) {
				console.error('加载规格失败:', e);
				this.specsError = '网络错误，规格加载失败';
			} finally {
				this.specsLoading = false;
			}
		},

		// 选择规格前校验（存在动态规格时）
		// 已在 addToCart 中统一校验，这里保留占位便于后续扩展

		// 从接口响应中提取规格分组
		extractSpecGroups(data) {
			const tryNormalize = (groupsRaw) => {
				if (!Array.isArray(groupsRaw)) return [];
				return groupsRaw.map(g => ({
					name: g.specName || g.name || g.attrName || g.groupName || '规格',
					values: (g.specValues || g.values || g.attrValues || g.valueList || g.list || [])
						.map(v => (typeof v === 'string' ? v : (v.valueName || v.name || v.value || v.text || '')))
						.filter(Boolean)
				})).filter(x => x.values && x.values.length > 0);
			};

			if (data.specList) return tryNormalize(data.specList);
			if (data.skuSpecList) return tryNormalize(data.skuSpecList);
			if (data.specs) return tryNormalize(data.specs);
			if (data.attrList) return tryNormalize(data.attrList);
			return [];
		},

		selectSpecValue(groupName, value) {
			this.$set(this.selectedSpecs, groupName, value);
			// 检查当前规格组是否为"规格"组，并且该值在specOptionsMap中有对应的价格信息
			if (groupName === '选择规格' && this.specOptionsMap && this.specOptionsMap[value]) {
				const opt = this.specOptionsMap[value];
				this.selectedSpecId = opt.id;
				this.selectedSpecPrice = (opt.price !== undefined && opt.price !== null) ? opt.price : null;
			}
		},
		
		// 隐藏规格选择弹窗
		hideSpecModal() {
			this.showSpecPopup = false;
			// 只有在团购模式时才重置团购模式标识，避免影响普通商品的购物车功能
			if (this.isGroupBuyingMode) {
				this.isGroupBuyingMode = false;
			}
		},
		
		// 选择颜色
		selectColor(color) {
			this.selectedColor = color;
		},
		
		// 选择规格
		selectSize(size) {
			this.selectedSize = size;
		},
		
		// 增加数量
		increaseQuantity() {
			if (this.isGroupBuyingMode) { this.quantity = 1; return; }
			this.quantity++;
		},
		
		// 减少数量
		decreaseQuantity() {
			if (this.isGroupBuyingMode) { this.quantity = 1; return; }
			if (this.quantity > 1) {
				this.quantity--;
			}
		},
		
		// 加入购物车
  async addToCart() {
      console.log('=== addToCart 开始执行 ===');

      const ut = uni.getStorageSync('userType')
      console.log('userType:', ut);

      if (String(ut) === '2') {
        if (!this.loginRedirected) {
          this.loginRedirected = true
          uni.navigateTo({ url: '/pages/login/login' })
		  return

        }
      }

      console.log('addToCart 方法被调用', {
        isGroupBuyingMode: this.isGroupBuyingMode,
        selectedProduct: this.selectedProduct,
        selectedSpecId: this.selectedSpecId,
        quantity: this.quantity,
        specGroups: this.specGroups
      });

			// 先调用后端接口
			try {
				const userId = uni.getStorageSync('userId') || '1098828115548966912';
				if (this.selectedSpecId) {
					// 有规格：insertUpdateShoppingCart
					const goodsParams = this.buildGoodsParamArray();
					const payload = {
						commoditySpecId: String(this.selectedSpecId),
						quantity: String(this.quantity || 1),
						goodsParamJson: JSON.stringify(goodsParams),
						userId
					};
					const resp = await insertUpdateShoppingCart(payload);
					if (!(resp && resp.head && resp.head.respCode === '0000000')) {
						uni.showToast({ title: (resp && resp.head && resp.head.respContent) || '加入购物车失败', icon: 'none' });
						return;
					}
				}
			} catch (e) {
				console.error('加入购物车接口失败:', e);
				uni.showToast({ title: '网络错误，加入购物车失败', icon: 'none' });
				return;
			}
			const cartItem = {
				id: Date.now(), // 使用时间戳作为唯一ID
				productId: this.selectedProduct.id,
				title: this.selectedProduct.title,
				price: this.selectedSpecPrice || this.selectedProduct.price,
				image: this.selectedProduct.image,
				color: (this.specGroups[0] && this.selectedSpecs[this.specGroups[0].name]) || this.selectedColor,
				size: (this.specGroups[1] && this.selectedSpecs[this.specGroups[1].name]) || this.selectedSize,
				specId: this.selectedSpecId || null,
				specName: (this.specGroups[0] && this.selectedSpecs[this.specGroups[0].name]) || null,
				quantity: this.quantity,
				selected: true
			};

			// 检查是否已存在相同规格的商品
			const existingIndex = this.cartItems.findIndex(item =>
				item.productId === cartItem.productId &&
				item.color === cartItem.color &&
				item.size === cartItem.size
			);

			if (existingIndex !== -1) {
				// 如果存在，增加数量
				this.cartItems[existingIndex].quantity += cartItem.quantity;
			} else {
				// 如果不存在，添加新项
				this.cartItems.push(cartItem);
			}

			// 保存到本地存储
			this.saveCartData();

			// 显示成功提示
			uni.showToast({
				title: '已加入购物车',
				icon: 'success'
			});
			// 重新获取商品列表，更新 in-cart 标记
			if (this.selectedProduct) { this.$set(this.selectedProduct, 'hasshop', 1); this.$set(this.selectedProduct, 'inCart', true); }

			// 刷新购物车数据
			this.loadServerCart();

			// 关闭弹窗
			this.hideSpecModal();
		},
		
		// 简化的添加购物车方法，用于新页面商品
		async addProductToCart(product) {
			this.selectedProduct = product;
			this.selectedColor = '';
			this.selectedSize = '';
			this.quantity = 1;
			
			// 检查商品是否有规格
			if (product.specs && product.specs.length > 0) {
				// 显示规格选择弹窗
				this.showSpecModal(product);
			} else {
				// 直接加入购物车
				await this.insertCartWithoutSpec();
			}
		},

		// 无规格：直接调用后端接口加入购物车
  async insertCartWithoutSpec() {
      const ut = uni.getStorageSync('userType')
      if (String(ut) === '2') {
        if (!this.loginRedirected) {
          this.loginRedirected = true
          uni.navigateTo({ 
            url: `/pages/login/login?redirect=/pages/shop/shop&productId=${this.selectedProduct.id}` 
          })
		  return

        }
      }
      try {
        const userId = uni.getStorageSync('userId') || '1098828115548966912';
				// 判断当前商品是否已在购物车（用于提示语）
				const preExisted = this.cartItems.some(item =>
					item.productId === this.selectedProduct.id &&
					item.color === this.selectedColor &&
					item.size === this.selectedSize
				);
				const resp = await insertShopCart({ id: String(this.selectedProduct.id), userId });
				if (resp && resp.head && resp.head.respCode === '0000000') {
					// 同步本地购物车
					const cartItem = {
						id: Date.now(),
						productId: this.selectedProduct.id,
						title: this.selectedProduct.title,
						price: this.selectedProduct.price,
						image: this.selectedProduct.image,
						color: this.selectedColor,
						size: this.selectedSize,
						quantity: this.quantity,
						selected: true
					};
					const existingIndex = this.cartItems.findIndex(item => item.productId === cartItem.productId && item.color === cartItem.color && item.size === cartItem.size);
					if (existingIndex !== -1) {
						this.cartItems[existingIndex].quantity += cartItem.quantity;
					} else {
						this.cartItems.push(cartItem);
					}
					this.saveCartData();
					uni.showToast({ title: preExisted ? '已加入购物车' : '加入成功', icon: 'success' });
					// 刷新商品列表
					if (this.selectedProduct) { this.$set(this.selectedProduct, 'hasshop', 1); this.$set(this.selectedProduct, 'inCart', true); }

					// 刷新购物车数据
					this.loadServerCart();
				} else {
					uni.showToast({ title: (resp && resp.head && resp.head.respContent) || '加入购物车失败', icon: 'none' });
				}
			} catch (e) {
				console.error('无规格加入购物车失败:', e);
				uni.showToast({ title: '网络错误，加入购物车失败', icon: 'none' });
			}
		},

		// 构造附加参数数组（排除规格名本身），转 goodsParamJson
		buildGoodsParamArray() {
			const arr = [];
			if (this.specGroups && this.specGroups.length > 0) {
				this.specGroups.forEach(g => {
					if (!g || !g.name) return;
					if (g.name === '规格') return; // 规格作为 commoditySpecId 已传
					const val = this.selectedSpecs[g.name];
					if (val) arr.push({ goodsContent: String(val), paramName: String(g.name) });
				});
			}
			return arr;
		},
		
		// 保存购物车数据到本地
		saveCartData() {
			try {
				uni.setStorageSync('cartItems', this.cartItems);
			} catch (e) {
				console.error('保存购物车数据失败:', e);
			}
		},
		
		// 从本地加载购物车数据
		loadCartData() {
			try {
				const cartData = uni.getStorageSync('cartItems');
				if (cartData) {
					this.cartItems = cartData;
				}
			} catch (e) {
				console.error('加载购物车数据失败:', e);
			}
		},
		
		// 关注店铺
		followShop() {
			uni.showToast({
				title: '关注成功',
				icon: 'success'
			});
		},
		
		// 联系客服
		contactShop() {
			uni.showActionSheet({
				itemList: ['在线客服', '电话客服'],
				success: (res) => {
					if (res.tapIndex === 0) {
						// 跳转到客服聊天页面
						uni.navigateTo({
							url: '/pages/address/addressSelect'
						})
					} else if (res.tapIndex === 1) {
						// 拨打电话
						uni.makePhoneCall({
							phoneNumber: '400-123-4567'
						});
					}
				}
			});
		},
		
		// 显示购物车抽屉
showCartDrawerModal() {
    if (this.cartCount > 0) {
        this.loadServerCart();
        this.showCartDrawer = true;
    }
},
		
		// 隐藏购物车抽屉
		hideCartDrawer() {
			this.showCartDrawer = false;
		},
		
		// 切换购物车抽屉显示状态
toggleCartDrawer() {
    if (this.cartCount > 0) {
        this.loadServerCart();
        this.showCartDrawer = !this.showCartDrawer;
    }
},
		
		// 增加购物车商品数量
		async increaseCartQuantity(index) {
			if (this.isUpdatingCartItem) return;
			const item = this.cartItems[index];
			const newQty = (parseInt(item.quantity || 0) || 0) + 1;
			try {
				this.isUpdatingCartItem = true;
				const userId = uni.getStorageSync('userId') || '1098828115548966912';
				if (item && item.id && item.specId) {
					const payload = { commoditySpecId: String(item.specId), quantity: String(newQty), id: String(item.id), userId };
					const resp = await insertUpdateShoppingCart(payload);
					if (!(resp && resp.head && resp.head.respCode === '0000000')) {
						uni.showToast({ title: (resp && resp.head && resp.head.respContent) || '更新数量失败', icon: 'none' });
						return;
					}
				}
				item.quantity = newQty;
				this.saveCartData();
				this.loadServerCart();
			} catch (e) {
				console.error('增加数量失败:', e);
				uni.showToast({ title: '网络错误，更新数量失败', icon: 'none' });
			} finally {
				this.isUpdatingCartItem = false;
			}
		},
		
		// 减少购物车商品数量
		async decreaseCartQuantity(index) {
			if (this.cartItems[index].quantity > 1) {
				this.cartItems[index].quantity--;
				await this.syncCartItemQuantity(index);
			} else {
				// 如果数量为1，则删除商品
				await this.syncCartItemDelete(index);
				return;
			}
			this.saveCartData();
		},
		
		// 删除购物车商品
		removeCartItem(index) {
			this.cartItems.splice(index, 1);
			this.saveCartData();
			
			// 如果购物车为空，关闭抽屉
			if (this.cartItems.length === 0) {
				this.hideCartDrawer();
			}
			
			uni.showToast({
				title: '已删除',
				icon: 'success',
				duration: 1000
			});
		},
		
		// 跳转购物车
		// 同步数量修改至后端（供加减按钮复用）
		async syncCartItemQuantity(index) {
			if (this.isUpdatingCartItem) return;
			const item = this.cartItems[index];
			if (!item) return;
			try {
				this.isUpdatingCartItem = true;
				const userId = uni.getStorageSync('userId') || '1098828115548966912';
				if (item.id && item.specId) {
					const payload = { commoditySpecId: String(item.specId), quantity: String(item.quantity || 0), id: String(item.id), userId };
					const resp = await insertUpdateShoppingCart(payload);
					if (!(resp && resp.head && resp.head.respCode === '0000000')) {
						uni.showToast({ title: (resp && resp.head && resp.head.respContent) || '更新数量失败', icon: 'none' });
						return;
					}
				}
				this.saveCartData();
				this.loadServerCart();
			} catch (e) {
				console.error('同步数量失败:', e);
				uni.showToast({ title: '网络错误，更新数量失败', icon: 'none' });
			} finally {
				this.isUpdatingCartItem = false;
			}
		},

		// 同步删除至后端（数量减到0时调用）
		async syncCartItemDelete(index) {
			if (this.isUpdatingCartItem) return;
			const item = this.cartItems[index];
			if (!item) return;
			try {
				this.isUpdatingCartItem = true;
				if (item.id) {
					const resp = await deleteShoppingCart({ id: String(item.id) });
					if (!(resp && resp.head && resp.head.respCode === '0000000')) {
						uni.showToast({ title: (resp && resp.head && resp.head.respContent) || '删除失败', icon: 'none' });
						return;
					}
				}
				this.cartItems.splice(index, 1);
				this.saveCartData();
				if (this.cartItems.length === 0) this.hideCartDrawer();
				this.loadServerCart();
			} catch (e) {
				console.error('同步删除失败:', e);
				uni.showToast({ title: '网络错误，删除失败', icon: 'none' });
			} finally {
				this.isUpdatingCartItem = false;
			}
		},

		async goToCart() {
			if (this.cartCount > 0) {
				try {
					// 获取当前店铺的购物车商品（只显示当前店铺的商品）
let currentShopItems = this.cartItems.filter(item => item.productId === this.selectedProduct.id);
					
					if (currentShopItems.length === 0) {
						uni.showToast({
							title: '请选择要结算的商品',
							icon: 'none'
						});
						return;
					}

					// 构造预订单参数
					const userId = uni.getStorageSync('userId') || '488004418403438592';
					
					// 按商家分组商品（只包含当前店铺）
					const sellerGroups = {};
					currentShopItems.forEach(item => {
						const sellerId = this.shopId || '194741188828467200'; // 使用当前店铺ID
						if (!sellerGroups[sellerId]) {
							sellerGroups[sellerId] = [];
						}
						sellerGroups[sellerId].push({
							cartId: item.id,
							quantity: item.quantity || 1,
							specId: item.specId
						});
					});

					// 构造jsonStr参数
					const orderData = [];
					for (const sellerId in sellerGroups) {
						orderData.push({
							sellerUserId: sellerId,
							specs: sellerGroups[sellerId]
						});
					}

					const requestData = {
						jsonStr: JSON.stringify(orderData),
						userId: userId
					};

					console.log('预订单请求参数:', requestData);

					// 调用预订单接口
					uni.showLoading({ title: '正在处理...' });
					const { preOrderByCart } = await import('../../api/cart.js');
					const result = await preOrderByCart(requestData);
					uni.hideLoading();

					console.log('预订单响应:', result);

					if (result && result.head && result.head.respCode === '0000000') {
						const orderData = result.body.data;
						
						// 将当前店铺的购物车商品信息传递给订单页面
						const cartItemsData = encodeURIComponent(JSON.stringify(currentShopItems));
						const shopInfoData = encodeURIComponent(JSON.stringify({
							shopId: this.shopId,
							shopName: this.shopInfo.name || this.shopInfo.storeName || '胖师傅商馆',
							shopAvatar: this.shopInfo.avatar || this.shopInfo.logoImg
						}));
						
						// 跳转到创建订单页面，传递预订单数据和购物车商品信息
						uni.navigateTo({
							url: `/pages/order/createOrder?tipAmount=${orderData.tipAmount}&tipDiscount=${orderData.tipDiscount}&proOrderId=${orderData.proOrderId}&totalMoney=${orderData.totalMoney}&isUp=${orderData.isUp}&desc=${encodeURIComponent(orderData.desc || '')}&cartItems=${cartItemsData}&shopInfo=${shopInfoData}`
						});
					} else {
						uni.showToast({
							title: result?.head?.respContent || '预订单创建失败',
							icon: 'none'
						});
					}
				} catch (error) {
					uni.hideLoading();
					console.error('创建预订单失败:', error);
					
				}
			}
		},
				// 从服务端加载购物车数据
				async loadServerCart() {
			try {
				// 如果用户没有登录，则不调用selectShoppingCart接口
				if (!uni.getStorageSync('access_token')) {
					console.log('用户未登录，跳过加载购物车数据');
					return;
				}
				const userId = uni.getStorageSync('userId') || '1098828115548966912';
				console.log('加载购物车数据:',  this.shopId);
				const resp = await selectShoppingCart({ userId: String(userId),sellerUserId: this.shopId });
				if (resp && resp.head && resp.head.respCode === '0000000') {
					const body = resp.body || {};
					const sellerList = Array.isArray(body.list) ? body.list : [];
					// 扁平化 specList
					const items = [];
					sellerList.forEach(seller => {
						const specList = Array.isArray(seller.specList) ? seller.specList : [];
						specList.forEach(sp => {
							const goodsParamArr = Array.isArray(sp.goodsParam) ? sp.goodsParam : [];
							const goodsParamText = goodsParamArr
								.map(p => `${p.paramName || ''}${p.paramName ? ':' : ''}${p.goodsContent || ''}`.trim())
								.filter(Boolean)
								.join(' ');
							items.push({
								id: sp.id, // 购物车项ID（后端）
								productId: sp.commodityRebuildId || sp.commoditySpecId, // 商品/规格关联ID
								title: sp.commodityName,
								price: parseFloat((sp.unitPrice || '0').toString()),
								image: sp.commodityImage,
								quantity: parseInt(sp.quantity || '1'),
								// 复用现有展示字段
								color: sp.commoditySpec || '',
								size: goodsParamText || '',
								specId: sp.commoditySpecId,
								specName: sp.commoditySpec,
								selected: true
							});
						});
					});
					this.cartItems = items;
					// 同步到本地存储（保持现有逻辑一致）
					this.saveCartData();
				} else {
					console.warn('获取服务端购物车失败:', resp);
				}
			} catch (e) {
				console.error('加载服务端购物车失败:', e);
			}
		},
		
		// 跳转到接口测试页面
		goToApiTest() {
			uni.navigateTo({
				url: '/pages/test/api-test'
			});
		},
		
		// 跳转到登录页面
		goToLogin() {
			uni.navigateTo({
				url: '/pages/login/login'
			});
		},
		
		// 申请定位权限并获取位置
		async requestLocationPermission() {
			// 判断是否在微信环境
			// #ifdef MP-WEIXIN
			const isWeixin = true;
			// #endif
			// #ifndef MP-WEIXIN
			const isWeixin = false;
			// #endif
			
			if (!isWeixin) {
				// 非微信环境，使用默认经纬度
				console.log('非微信环境，使用默认经纬度');
				this.userLocation = {
					latitude: 30.29187774658203,
					longitude: 120.08363342285156,
					address: '默认位置'
				};
				return;
			}
			
			// 微信环境，申请定位权限
			try {
				const locationData = await LocationUtils.requestLocationAndGet({
					showLoading: true,
					saveToStorage: true,
					onSuccess: (result) => {
						console.log('定位成功:', result);
						
					},
					onFail: (error) => {
						console.error('定位失败:', error);
						// 显示错误提示并退出页面
						LocationUtils.showLocationDeniedAndExit();
					}
				});
				
				// 可以在这里处理获取到的位置信息
				this.handleLocationSuccess(locationData);
				
			} catch (error) {
				console.error('定位权限申请失败:', error);
				// 用户拒绝定位权限或其他错误，退出页面
				LocationUtils.showLocationDeniedAndExit('无法获取位置信息，请检查定位权限设置');
			}
		},
		
		// 处理定位成功后的逻辑
		handleLocationSuccess(locationData) {
			// 可以根据位置信息做一些业务处理
			// 比如：根据位置筛选附近的商品、计算配送费用等
			console.log('用户位置信息:', locationData);
			
			// 示例：保存位置信息到页面数据中
			this.userLocation = locationData;
		},
		
		// 跳转到定位测试页面
		goToLocationTest() {
			uni.navigateTo({
				url: '/pages/test/location-test'
			});
		},

		// 悬浮按钮：点击进入"我的"
		goToMine() {
			if (this.isDraggingFloat || this.dragMoved) return;
			// 跳转到"我的"页面
			uni.navigateTo({ url: '/pages/user/user' });
		},

		// 悬浮按钮：触摸开始
		onFloatTouchStart(e) {
			this.isDraggingFloat = true;
			const t = (e.touches && e.touches[0]) || {};
			this.dragStartY = t.clientY || t.pageY || 0;
			this.dragStartTop = this.floatBtnTop;
			this.dragMoved = false;
		},

		// 悬浮按钮：触摸移动（仅允许上下）
		onFloatTouchMove(e) {
			if (!this.isDraggingFloat) return;
			const t = (e.touches && e.touches[0]) || {};
			const y = t.clientY || t.pageY || 0;
			const delta = y - this.dragStartY;
			if (Math.abs(delta) > 3) this.dragMoved = true;
			const nextTop = this.dragStartTop + delta;
			this.floatBtnTop = this.clampFloatTop(nextTop);
		},

		// 悬浮按钮：触摸结束，保存位置
		onFloatTouchEnd() {
			this.isDraggingFloat = false;
			try { uni.setStorageSync('mineFloatTop', this.floatBtnTop); } catch (e) {}
			setTimeout(() => { this.dragMoved = false; }, 100);
		},

		// 约束悬浮按钮可拖动的上下边界
		clampFloatTop(val) {
			const minTop = 100; // 顶部安全距离
			const maxTop = Math.max(minTop, (this.windowHeight || 667) - this.floatBtnSize - 100);
			return Math.min(Math.max(val, minTop), maxTop);
		},
		
		// 获取团购价格（优先级：团购价格 > 促销价格 > 原价）
		getGroupBuyingPrice(item) {
			if (!item) return '';

			// 优先显示团购价格
			if (item.isGroupBuying == 1 && item.groupBuying) {
				const groupPrice = item.groupBuying.price || item.promotionPrice || item.price;
				return parseFloat(groupPrice.toString().replace('¥', ''));
			}

			// 其次显示促销价格
			if (item.isPromotion == 1 && item.promotionPrice) {
				return parseFloat(item.promotionPrice.toString().replace('¥', ''));
			}

			// 最后显示原价
			return item.price ? parseFloat(item.price.toString().replace('¥', '')) : '';
		},

		// 格式化团购截止时间
		formatGroupDeadline(endTime) {
			if (!endTime) {
				// 默认显示格式
				const now = new Date();
				const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
				const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
				const date = String(tomorrow.getDate()).padStart(2, '0');
				const hours = String(tomorrow.getHours()).padStart(2, '0');
				const minutes = String(tomorrow.getMinutes()).padStart(2, '0');
				const seconds = String(tomorrow.getSeconds()).padStart(2, '0');
				return `${month}/${date}  ${hours}:${minutes}:${seconds}`;
			}

			try {
				const deadline = new Date(endTime);
				const month = String(deadline.getMonth() + 1).padStart(2, '0');
				const date = String(deadline.getDate()).padStart(2, '0');
				const hours = String(deadline.getHours()).padStart(2, '0');
				const minutes = String(deadline.getMinutes()).padStart(2, '0');
				const seconds = String(deadline.getSeconds()).padStart(2, '0');
				return `${month}/${date}  ${hours}:${minutes}:${seconds}`;
			} catch (error) {
				return '09/06  11:27:00';
			}
		},

		// 参与团购
		async joinGroupBuying(item) {
			console.log('参与团购:', item);
			// 设置团购模式标识
			this.isGroupBuyingMode = true;

			if (item.isGroupBuying == 1) {
				// 先获取团购商品详情，检查是否有规格需要选择
				try {
					const userId = uni.getStorageSync('userId') || '1098828115548966912';
					const requestData = {
						id: item.id || item.commodityId,
						userId: userId
					};

					const { getCommodityDetails } = await import('../../api/cart.js');
					const resp = await getCommodityDetails(requestData);

					if (resp && resp.head && resp.head.respCode === '0000000') {
						const body = resp.body && resp.body.data;
						console.log('团购商品详情:', body);

						// 更新商品数据，包含最新的团购信息
						if (body) {
							// 合并最新的团购数据
							this.selectedProduct = {
								...item,
								...body,
								// 保持原有的显示字段
								title: item.title || item.commodityName || body.commodityName,
								image: item.image || item.fileUrl || body.commodityMainImage
							};
						} else {
							this.selectedProduct = item;
						}

						// 检查是否有规格
						const hasSpec = body && body.specList && body.specList.length > 0;

						if (hasSpec) {
							// 有规格，显示规格选择弹窗
							this.showSpecModal(this.selectedProduct);
						} else {
							// 无规格，直接跳转到团购结算
							this.quantity = 1;
							this.goToGroupCheckout();
						}
					} else {
						// 接口调用失败，使用原始数据显示规格弹窗
						console.warn('获取团购商品详情失败，使用原始数据');
						this.selectedProduct = item;
						this.showSpecModal(item);
					}
				} catch (error) {
					console.error('获取团购商品详情失败:', error);
					// 失败时使用原始数据显示规格弹窗
					this.selectedProduct = item;
					this.showSpecModal(item);
				}
			}
		},

		// 团购结算
		async goToGroupCheckout() {
			// 若存在动态规格，需校验是否已选择
			if (this.specGroups.length > 0) {
				const unselected = this.specGroups.find(g => !this.selectedSpecs[g.name]);
				if (unselected) {
					uni.showToast({ title: `请选择${unselected.name}`, icon: 'none' });
					return;
				}
			}

			try {
				// 准备团购商品数据
				const groupBuyingItem = {
					id: this.selectedProduct.id,
					productId: this.selectedProduct.id,
					title: this.selectedProduct.title || this.selectedProduct.commodityName,
					price: this.selectedSpecPrice || this.selectedProduct.price,
					originalPrice: this.selectedProduct.originalPrice || this.selectedProduct.price,
					image: this.selectedProduct.image || this.selectedProduct.fileUrl,
					color: (this.specGroups[0] && this.selectedSpecs[this.specGroups[0].name]) || this.selectedColor,
					size: (this.specGroups[1] && this.selectedSpecs[this.specGroups[1].name]) || this.selectedSize,
					specId: this.selectedSpecId || null,
					specName: (this.specGroups[0] && this.selectedSpecs[this.specGroups[0].name]) || null,
					quantity: this.quantity,
					selected: true,
					// 团购相关信息
					isGroupBuying: 1,
					groupBuying: this.selectedProduct.groupBuying,
					gbOrderList: this.selectedProduct.gbOrderList
				};

				console.log('团购商品数据:', groupBuyingItem);

				// 构造团购预下单参数
				const userId = uni.getStorageSync('userId') || '488004418403438592';

				// 构造商品参数JSON（如果有规格选择的话）
				let goodsParamJson = '';
				if (this.specGroups.length > 0) {
					const goodsParams = this.buildGoodsParamArray();
					goodsParamJson = JSON.stringify(goodsParams);
				}

				const requestData = {
					specId: groupBuyingItem.specId || '', // 规格ID
					quantity: String(groupBuyingItem.quantity || 1), // 数量
					userId: userId, // 用户ID
					goodsParamJson: goodsParamJson // 选中的商品参数（可选）
				};

				console.log('团购预下单请求参数:', requestData);

				// 调用团购预下单接口
				uni.showLoading({ title: '正在处理...' });
				const { preOrderBySingle } = await import('../../api/cart.js');
				const result = await preOrderBySingle(requestData);
				uni.hideLoading();

				console.log('团购预订单响应:', result);

				if (result && result.head && result.head.respCode === '0000000') {
					const orderData = result.body.data;

					// 构造商品和店铺信息
					const cartItemsData = encodeURIComponent(JSON.stringify([groupBuyingItem]));
					const shopInfoData = encodeURIComponent(JSON.stringify({
						shopId: this.shopId,
						shopName: this.shopInfo.name || this.shopInfo.storeName || '胖师傅商馆',
						shopAvatar: this.shopInfo.avatar || this.shopInfo.logoImg
					}));

					// 关闭规格弹窗（如果有打开的话）
					if (this.showSpecPopup) {
						this.hideSpecModal();
					} else {
						// 没有弹窗时手动重置团购模式
						this.isGroupBuyingMode = false;
					}

					// 跳转到创建订单页面，传递预订单数据和团购商品信息
					uni.navigateTo({
						url: `/pages/order/createOrder?proOrderId=${orderData.proOrderId}&totalMoney=${orderData.totalMoney}&isUp=${orderData.isUp}&desc=${encodeURIComponent(orderData.desc || '')}&cartItems=${cartItemsData}&shopInfo=${shopInfoData}&isGroupBuying=1`
					});
				} else {
					// 处理错误响应，根据错误码显示相应提示
					let errorMessage = '团购预订单创建失败';

					if (result && result.head) {
						const respCode = result.head.respCode;
						const respContent = result.head.respContent;

						// 根据错误码处理特定错误
						if (respCode === '0000013') {
							errorMessage = respContent || '自己商品不可购买';
						} else if (respContent) {
							errorMessage = respContent;
						}
					}

					// 先关闭规格弹窗（如果有），确保错误提示能在最顶层显示
					if (this.showSpecPopup) {
						this.hideSpecModal();
					}

					// 延迟显示错误提示，确保弹窗完全关闭后再显示
					setTimeout(() => {
						uni.showModal({
							title: '提示',
							content: errorMessage,
							showCancel: false,
							confirmText: '确定'
						});
					}, 200);
				}
			} catch (error) {
				uni.hideLoading();
				console.error('团购预订单创建失败:', error);

				// 先关闭规格弹窗（如果有），确保错误提示能在最顶层显示
				if (this.showSpecPopup) {
					this.hideSpecModal();
				}

				
			}
		},

		// 处理头像加载错误
		handleAvatarError(e) {
			console.error('头像加载失败:', e);
			// 设置默认头像
			if (e.target) {
				const originalUrl = e.target.src;
				e.target.src = this.getDefaultAvatar(originalUrl);
			}
		},

		// 处理头像加载成功
		handleAvatarLoad(e) {
			console.log('头像加载成功:', e);
		},

		// 获取有效的头像URL
		getValidAvatarUrl(url) {
			// 默认头像列表
			const defaultAvatars = [
				'/static/icons/about.png',
				'/static/icons/address.png',
				'/static/icons/man.png'
			];

			if (!url) {
				// 随机返回一个默认头像
				return defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];
			}

			// 如果是本地路径，直接返回
			if (url.startsWith('/static/') || url.startsWith('./') || url.startsWith('../')) {
				return url;
			}

			// 对于外部URL，直接尝试加载（uni-app支持webp等格式）
			// 如果加载失败，会在@error事件中处理
			if (url.startsWith('http://') || url.startsWith('https://')) {
				return url;
			}

			// 其他情况使用默认头像
			return defaultAvatars[0];
		},

		// 获取默认头像（用于错误回退）
		getDefaultAvatar(originalUrl) {
			const defaultAvatars = [
				'/static/icons/about.png',
				'/static/icons/address.png',
				'/static/icons/man.png'
			];

			if (originalUrl) {
				// 根据URL生成一个固定的默认头像（保持一致性）
				const hash = originalUrl.length % defaultAvatars.length;
				return defaultAvatars[hash];
			}

			return defaultAvatars[0];
		},

		// 添加团购测试数据
		// 新的：头像加载错误回退，更新数据以触发重新渲染
		onAvatarError(e, user) {
			try {
				const originalUrl = (user && user.userAvatar) || '';
				const fallback = this.getDefaultAvatar(originalUrl);
				if (user) {
					this.$set(user, 'userAvatar', fallback);
				}
			} catch (err) {
				console.error('onAvatarError 处理失败:', err);
			}
		},

		// 新的：更稳健的头像URL规范化，统一https并去掉webp后缀
		getValidAvatarUrl2(url) {
			const defaults = [
				'/static/icons/about.png',
				'/static/icons/address.png',
				'/static/icons/8.png'
			];
			if (!url) return defaults[Math.floor(Math.random() * defaults.length)];

			let u = String(url || '');
			if (u.startsWith('//')) u = 'https:' + u;
			if (u.startsWith('/static/') || u.startsWith('./') || u.startsWith('../')) return u;
			if (u.startsWith('http://')) u = 'https://' + u.slice('http://'.length);
			if (/(\.jpg|\.jpeg|\.png)@/.test(u)) {
				u = u.replace(/@.*$/, '');
			} else if (/\.webp(\?.*)?$/i.test(u)) {
				u = u.replace(/\.webp(\?.*)?$/i, '.jpg');
			}
			if (u.startsWith('https://')) return u;
			return defaults[0];
		},

		addGroupBuyingTestData() {
			console.log('开始添加团购测试数据...');
			console.log('当前recommendedGoodList:', this.recommendedGoodList);

			const groupBuyingProducts = [
				{
					id: 'group_001',
					title: '',
					image: '/static/temp/food1.jpg',
					price: 18.8,
					originalPrice: 25.0,
					isGroupBuying: 1,
					groupBuying: {
						count: 5,
						groupBuyingNum: 3,
						price: 12.8,
						endTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
					},
					gbOrderList: [
						{
							id: 1,
							userId: 1020489530509234200,
							userAvatar: "https://i0.hdslb.com/bfs/face/8d7a0d1e4e87ac4604a5e8d5a5334eb1cfe393aa.jpg@128w_128h_1c_1s.webp"
						},
						{
							id: 2,
							userId: 1020489530509234201,
							userAvatar: "/static/icons/about.png"
						}
					],
					categoryId: '',
					tag: '团购'
				},
				{
					id: 'group_002',
					title: '',
					image: '/static/temp/food2.jpg',
					price: 35.0,
					originalPrice: 45.0,
					isGroupBuying: 1,
					groupBuying: {
						count: 4,
						groupBuyingNum: 2,
						price: 28.8,
						endTime: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString()
					},
					gbOrderList: [
						{
							id: 1,
							userId: 1020489530509234202,
							userAvatar: "/static/icons/address.png"
						}
					],
					categoryId: '',
					tag: '团购'
				}
			];

			// 将团购商品添加到推荐商品列表的前面
			console.log('添加前的recommendedGoodList长度:', this.recommendedGoodList ? this.recommendedGoodList.length : 0);

			if (this.recommendedGoodList && this.recommendedGoodList.length > 0) {
				this.recommendedGoodList = [...groupBuyingProducts, ...this.recommendedGoodList];
			} else {
				this.recommendedGoodList = groupBuyingProducts;
			}

			console.log('添加后的recommendedGoodList长度:', this.recommendedGoodList.length);
			console.log('添加团购测试数据完成:', groupBuyingProducts);
			console.log('最终recommendedGoodList:', this.recommendedGoodList);
		}
	}
}
</script>

<style lang="scss">
/* 注意：视觉样式（颜色/间距/字体等）统一在 pages/shop/shop-figma-styles.scss 维护。
   本文件仅保留结构/布局相关样式，避免重复与优先级冲突。*/

/* 轮播图样式 */
.carousel {
	height: 722rpx;
	position: relative;
	swiper {
		height: 100%;
	}
	.image-wrapper {
		width: 100%;
		height: 100%;
		position: relative;
	}
	.swiper-item {
		display: flex;
		justify-content: center;
		align-content: center;
		height: 750rpx;
		overflow: hidden;
		image {
			width: 100%;
			height: 100%;
		}
	}
	.carousel-video {
		width: 100%;
		height: 100%;
	}
	.play-btn {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 100rpx;
		height: 100rpx;
		background: rgba(0, 0, 0, 0.5);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		.play-icon {
			width: 50rpx;
			height: 50rpx;
		}
	}
	::v-deep .uni-swiper-dots {
		.uni-swiper-dot {
			width: 20rpx !important;
			height: 6rpx !important;
			border-radius: 3rpx !important;
			background-color: #333 !important;
			margin: 0 6rpx !important;
			&.uni-swiper-dot-active {
				background-color: #FA4D0E !important;
			}
		}
	}
	/deep/ .uni-swiper-dots {
		.uni-swiper-dot {
			width: 20rpx !important;
			height: 6rpx !important;
			border-radius: 3rpx !important;
			background-color: #333 !important;
			margin: 0 6rpx !important;
			&.uni-swiper-dot-active {
				background-color: #FA4D0E !important;
			}
		}
	}
}

.shop-container {
	background-color: #ffffff;
	height: auto;
	display: flex;
	flex-direction: column;
	position: relative;
}

/* 页面整体高度与布局修复，取消固定高度限制 */
page, body, html { height: auto !important; }
.shop-container {
  min-height: auto;
  display: flex;
  flex-direction: column;
}

/* 主体内容：左右布局区域 - 取消固定高度 */
.main-content {
  display: flex;
  position: relative;
}

/* 左侧分类列：支持滚动 - 取消固定高度 */
.left-categories {
  width: 216rpx;
  position: relative;
  flex-shrink: 0;
}
.left-categories .category-scroll {
  height: auto;
}

/* 右侧商品列：支持滚动 - 取消固定高度 */
.right-products {
  flex: 1;
  min-width: 0;
  position: relative;
}
.right-products .products-scroll {
  height: auto;
  padding-bottom: 160rpx; /* 用padding预留购物车高度，避免内容被遮挡 */
  box-sizing: border-box;
}

/* 店铺头部卡片 - 根据Figma设计重新设计 */
.shop-header-card {
	background: #ffffff;
	padding: 0;
	margin: 0;
	border-radius: 0;
	box-shadow: none;
	border-bottom: 1rpx solid #F5F5F5;
	
	.shop-main-info {
		padding: 26rpx 20rpx;
		display: flex;
		position: relative;
		
		.shop-logo-section {
					display: flex;
					flex-direction: column;
					align-items: flex-start;
					margin-right: 20rpx;
					flex-shrink: 0;
					
					.shop-logo {
						width: 210rpx;
						height: 210rpx;
						border: 4rpx solid #FFF;
						border-radius: 20rpx;
						margin-top: -78rpx;
					}
				}
		
		.shop-details {
				flex: 1;
				padding-top: 0;
			
	
			
			.shop-stats {
				display: flex;
				align-items: center;
				margin-bottom: 12rpx;
				margin-top: 10rpx;
	
				.stat-item {
					display: flex;
					align-items: center;
					
					.icon-with-text {
						position: relative;
						display: inline-block;
					}
					
					.guarantee-text {
						color: #6A4000;
						font-family: "PingFang SC";
						font-size: 16rpx;
						font-style: normal;
						font-weight: 400;
						position: absolute;
						top: 50%;
						left: 50%;
						transform: translate(-50%, -50%);
					}
					
					.yticon {
						font-size: 24rpx;
						color: #6A4000;
						margin-right: 6rpx;
						background: #FFE4B5;
						width: 28rpx;
						height: 28rpx;
						border-radius: 50%;
						display: flex;
						align-items: center;
						justify-content: center;
					}
					
					.stat-value {
						font-size: 20rpx;
						color: #333333;
						font-family: 'PingFang SC';
					}
				}
			}
			

			
			.shop-address {
				font-size: 24rpx;
				color: #333333;
				margin-bottom: 8rpx;
				font-family: 'PingFang SC';
				width: 400rpx;
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
			}
			
		
		}
		
		.shop-location-icon {
			position: absolute;
			right: 20rpx;
			top: 20rpx;
			width: 112rpx;
			height: 164rpx;
			display: flex;
			flex-direction: column;
			align-items: center;
			
			.location-img {
				width: 100%;
				height: 100%;
			}
			.phone-content { cursor: pointer; }
			.phone-text { white-space: nowrap; }
		}
	}

		.shop-notice {
				width: 710rpx;
				min-height: 80rpx;
				max-height: 160rpx;
				background: rgba(250, 77, 14, 0.10);
				border-radius: 8rpx;
				display: flex;
				align-items: flex-start;
				padding: 16rpx 24rpx !important;
				margin: 20rpx;
				font-size: 24rpx;
				font-family: PingFang SC;
				font-weight: 400;
				color: #FA4D0E;
				overflow: hidden;

				.notice-icon {
					width: 32rpx;
					height: 32rpx;
					flex-shrink: 0;
					margin-right: 12rpx;
					margin-top: 8rpx;
				}

				.notice-content {
					flex: 1;
					max-height: 128rpx;
					overflow: hidden;
					position: relative;

					.notice-scroll-wrapper {
						display: flex;
						flex-direction: column;
						width: 100%;

						.notice-text {
							display: block;
							line-height: 40rpx;
							word-wrap: break-word;
							white-space: normal;
							width: 100%;

							&.scrolling {
								animation: noticeScrollVertical linear infinite;
							}

							&.notice-text-clone {
								margin-top: 16rpx;
							}
						}
					}
				}
			}

}

/* 通知栏垂直滚动动画 */
@keyframes noticeScrollVertical {
	0% {
		transform: translateY(0);
	}
	100% {
		transform: translateY(-100%);
	}
}

/* 二维码大图弹窗 */
.image-modal-overlay {
	position: fixed;
	top: 0; left: 0; right: 0; bottom: 0;
	background: rgba(0,0,0,0.6);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 9999;
}
.image-modal {
	width: 640rpx;
	background: #fff;
	border-radius: 16rpx;
	overflow: hidden;
	display: flex;
	flex-direction: column;
}
.image-modal .modal-image {
	width: 100%;
	display: block;
}
.image-modal .modal-actions {
	display: flex;
	padding: 20rpx;
	gap: 20rpx;
}
.image-modal .btn-cancel,
.image-modal .btn-save {
	flex: 1;
	height: 80rpx;
	border: none;
	border-radius: 12rpx;
	font-size: 28rpx;
	line-height: 80rpx;
}
.image-modal .btn-cancel { background: #f2f2f2; color: #333; }
.image-modal .btn-save { background: #FA4D0E; color: #fff; }

/* 店铺信息展示部分 - 删除，不再需要 */
.shop-info-sections {
	display: none;
}

/* 新页面样式 */
.store-center {
	padding: 20rpx;
}

/* 店铺展示 */
.store-banner {
	margin-bottom: 30rpx;
}

.store-banner h2 {
	font-size: 32rpx;
	font-weight: 600;
	color: #323233;
	margin-bottom: 20rpx;
}

.banner-list {
	display: flex;
	overflow-x: scroll;
	gap: 20rpx;
	padding-bottom: 10rpx;
}

.banner-item {
	flex-shrink: 0;
	width: 335rpx;
	height: 200rpx;
}

.banner-item image {
	width: 100%;
	height: 100%;
	border-radius: 10rpx;
}

/* 新品上市 */
.new-products {
	margin-bottom: 30rpx;
}

.new-products h2 {
	font-size: 32rpx;
	font-weight: 600;
	color: #323233;
	margin-bottom: 20rpx;
}

.product-list {
	display: flex;
	overflow-x: scroll;
	gap: 20rpx;
	padding-bottom: 10rpx;
}

.product-card {
	flex-shrink: 0;
	width: 150rpx;
}

.product-card .product-image {
	width: 150rpx;
	height: 150rpx;
	margin-bottom: 10rpx;
}

.product-card .product-image image {
	width: 100%;
	height: 100%;
	border-radius: 10rpx;
}

.product-card .product-name {
	font-size: 24rpx;
	color: #323233;
	margin-bottom: 10rpx;
	line-height: 1.2;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.product-card .product-price {
	font-size: 28rpx;
	font-weight: 600;
	color: #FA4D0E;
	margin-bottom: 10rpx;
}

.product-card .add-to-cart {
	width: 40rpx;
	height: 40rpx;
}

.product-card .add-to-cart image {
	width: 100%;
	height: 100%;
}

/* 正在促销 */
.promotion-products {
	margin-bottom: 30rpx;
}

.promotion-products h2 {
	font-size: 32rpx;
	font-weight: 600;
	color: #323233;
	margin-bottom: 20rpx;
}

/* 为你推荐 */
.recommended-products {
	margin-bottom: 30rpx;
}

.recommended-products h2 {
	font-size: 32rpx;
	font-weight: 600;
	color: #323233;
	margin-bottom: 20rpx;
}

.recommended-list {
	display: flex;
	gap: 20rpx;
}

.recommended-card {
	flex: 1;
}

.recommended-card .product-image {
	width: 100%;
	height: 200rpx;
	margin-bottom: 10rpx;
}

.recommended-card .product-image image {
	width: 100%;
	height: 100%;
	border-radius: 10rpx;
}

.recommended-card .product-name {
	font-size: 24rpx;
	color: #323233;
	margin-bottom: 10rpx;
	line-height: 1.2;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.recommended-card .product-price {
	font-size: 28rpx;
	font-weight: 600;
	color: #FA4D0E;
	margin-bottom: 10rpx;
}

.recommended-card .add-to-cart {
	width: 40rpx;
	height: 40rpx;
}

.recommended-card .add-to-cart image {
	width: 100%;
	height: 100%;
}



/* 主体内容区域：左右布局 - 移除重复定义，使用前面的flex布局 */

/* 左侧分类区域 - 取消固定高度 */
.left-categories {
	width: 216rpx;
	background: #F4F4F4;
	
	.category-scroll {
		height: auto;
		
		.category-item {
			padding: 30rpx 0;
			font-size: 28rpx;
			color: rgba(0, 0, 0, 0.62);
			text-align: center;
			background: #F4F4F4;
			font-family: 'PingFang SC';
			height: 100rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			
			&.active {
				background: #ffffff;
				color: #000000;
				font-weight: 400;
			}
		}
	}
}

/* 右侧商品区域 - 取消固定高度 */
.right-products {
	flex: 1;
	background: #fff;
	
	.products-scroll {
		height: auto;
		/* 确保滚动到底部时能触发加载更多 */
		padding-bottom: 20rpx;
		
		.products-list {
			padding: 0;
			
			.product-item {
				display: flex;
				padding: 20rpx;
				border-bottom: 2rpx solid #EFEFEF;
				position: relative;
				align-items: flex-start;

				&:last-child {
					border-bottom: none;
				}

				// 团购商品样式覆盖
				&.group-buying-item {
					padding: 0;
					border-bottom: none;
					align-items: stretch;
				}
				
				.product-image {
					position: relative;
					width: 136rpx;
					height: 136rpx;
					margin-right: 18rpx;
					flex-shrink: 0;
					
					image {
						width: 100%;
						height: 100%;
						border-radius: 16rpx;
					}
					
					.product-tag {
						position: absolute;
						top: 8rpx;
						left: 8rpx;
						background: #FA4D0E;
						color: #ffffff;
						font-size: 20rpx;
						padding: 4rpx 8rpx;
						border-radius: 4rpx;
						font-family: 'PingFang SC';
						z-index: 2;
					}

					/* 促销贴图（替代文字标签） */
					.product-tag-img {
						position: absolute;
right: 0rpx;						width: 40rpx;
						height: 40rpx; /* 固定20*20px */
						z-index: 2;
					}
					
					/* 团购信息样式 */
					.group-buying-info {
						position: absolute;
						bottom: 0;
						left: 0;
						right: 0;
						background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(0, 0, 0, 0.7) 100%);
						padding: 12rpx 8rpx 8rpx 8rpx;
						border-radius: 0 0 16rpx 16rpx;
						z-index: 1;
						
						.group-buying-detail {
							display: flex;
							justify-content: space-between;
							align-items: center;
							
							.group-buying-text {
								color: #ffffff;
								font-size: 20rpx;
								font-family: 'PingFang SC';
							}
							
							.group-buying-price {
								color: #FFD700;
								font-size: 22rpx;
								font-weight: bold;
								font-family: 'PingFang SC';
							}
						}
					}
				}
				
				.product-info {
					flex: 1;
					display: flex;
					flex-direction: column;
					padding-top: 5rpx;
					
					.product-title {
						font-size: 32rpx;
						color: #333333;
						font-weight: 400;
						line-height: 44rpx;
						margin-bottom: 12rpx;
						font-family: 'PingFang SC';
						display: -webkit-box;
						-webkit-box-orient: vertical;
						-webkit-line-clamp: 2;
						line-clamp: 2;
						overflow: hidden;
					}
					
					.product-price {
						display: flex;
						align-items: baseline;
						margin-bottom: 12rpx;
						
						.price {
							font-size: 24rpx;
							color: #666666;
							font-family: 'PingFang SC';
							margin-right: 16rpx;
							
							&::after {
								content: '/个';
								font-size: 24rpx;
							}
							
							&.group-price {
								color: #FA4D0E;
								font-weight: bold;
								font-size: 26rpx;
							}
						}
						
						.original-price {
							font-size: 24rpx;
							color: #999;
							text-decoration: line-through;
						}
					}
					
					.product-bottom-row {
						display: flex;
						padding-right: 10rpx;
						align-items: center;
						justify-content: space-between;
					}
					
					.product-sales {
						font-size: 28rpx;
						color: #FA4D0E;
						font-family: 'PingFang SC';
						flex: 1;
						
					
						text {
							font-size: 28rpx;
							font-weight: 400;
						}
					}
					
					.product-cart {
						width: 48rpx;
						height: 48rpx;
						border-radius: 50%;
						display: flex;
						align-items: center;
						justify-content: center;
						flex-shrink: 0;
						
						.cart-icon {
							width: 100%;
							height: 100%;
						}
					}
				}
			}
		}
		
		/* .load-more-container {
			text-align: center;
			padding: 20rpx;
			font-size: 28rpx;
			color: #999;
		} */
	}
}

/* 规格选择弹窗 */
.spec-modal {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background: rgba(0, 0, 0, 0.6);
	z-index: 9999;
	display: flex;
	align-items: center;
	justify-content: center;
	
	.spec-content {
		width: 640rpx;
		background: #fff;
		border-radius: 16rpx;
		padding: 0;
		max-height: 912rpx;
		
		.spec-header {
			display: flex;
			align-items: flex-start;
			padding: 18rpx 22rpx;
			position: relative;
			
			.product-info-modal {
				flex: 1;
				display: flex;
				align-items: flex-start;
				
				.product-image-modal {
					width: 96rpx;
					height: 96rpx;
					border-radius: 16rpx;
					margin-right: 22rpx;
				}
				
				.product-detail-modal {
					flex: 1;
					
					.product-title-modal {
						font-size: 32rpx;
						color: #333;
						line-height: 44rpx;
						margin-bottom: 10rpx;
						display: block;
						font-family: 'PingFang SC';
						font-weight: 400;
					}
					
					.product-price-modal {
						font-size: 32rpx;
						color: #FA4D0E;
						font-weight: 400;
						font-family: 'PingFang SC';
						
						&::before {
							content: '￥';
							font-size: 28rpx;
						}
						
						&::after {
							content: '/份';
							font-size: 28rpx;
						}
					}
				}
			}
			
			.close-btn {
				font-size: 48rpx;
				color: #333;
				width: 80rpx;
				height: 80rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				position: absolute;
				right: 22rpx;
				top: 18rpx;
			}
		}
		
		.spec-divider {
			width: 100%;
			height: 2rpx;
			background: #EFEFEF;
		}
		
		.selected-specs {
			padding: 20rpx 22rpx;
			background: #F4F4F4;
			font-size: 28rpx;
			color: #333;
			font-family: 'PingFang SC';
			font-weight: 400;
			line-height: 40rpx;
			margin: 0 22rpx;
			border-radius: 8rpx;
			margin-bottom: 48rpx;
		}
		
		.spec-options {
			padding: 0 22rpx;
			max-height: 340rpx;
			overflow-y: auto;
			margin-top: 24rpx;
			
			.spec-loading {
				color: #888;
				font-size: 28rpx;
				padding: 24rpx 0;
				text-align: center;
			}
			
			.spec-group {
				margin-bottom: 20rpx;
				
				.spec-label {
					font-size: 28rpx;
					color: #666;
					margin-bottom: 24rpx;
					display: block;
					font-family: 'PingFang SC';
					font-weight: 400;
				}
				
				.spec-items {
					display: flex;
					flex-wrap: wrap;
					
					.spec-item {
						padding: 12rpx 24rpx;
						border-radius: 8rpx;
						font-size: 28rpx;
						color: #333;
						margin-right: 24rpx;
						margin-bottom: 24rpx;
						outline: 2rpx solid #C4C4C4;
						outline-offset: -2rpx;
						font-family: 'PingFang SC';
						font-weight: 400;
						
						&.active {
							outline: 2rpx solid #FA4D0E;
							color: #FA4D0E;
							background: transparent;
						}
						
						.spec-price {
							color: #999;
							margin-left: 8rpx;
							font-size: 24rpx;
						}
					}
				}
			}
		}
		
		.quantity-section {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 22rpx;
			margin-bottom: 48rpx;
			
			.quantity-label {
				font-size: 28rpx;
				color: #666;
				font-family: 'PingFang SC';
				font-weight: 400;
			}
			
			.quantity-control {
				display: flex;
				flex-direction: column;
				align-items: center;
				width: 160rpx;
				height: 40rpx;
				position: relative;
				
				.quantity-btn {
					width: 40rpx;
					height: 40rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 16rpx;
					color: #333;
					background: transparent;
					font-family: 'PingFang SC';
					font-weight: 400;
					border: none;
					position: absolute;
					
					&:first-child {
						top: 0;
						left: 0;
					}
					
					&:last-child {
						bottom: 0;
						right: 0;
					}
				}
				
				.quantity-num {
					width: 80rpx;
					height: 80rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 32rpx;
					color: #333;
					background: transparent;
					font-family: 'PingFang SC';
					font-weight: 400;
					border: none;
					position: absolute;
					top: 50%;
					left: 50%;
					transform: translate(-50%, -50%);
				}
			}
		}
		
		.spec-actions {
			padding: 0 22rpx 22rpx;
			
			.add-cart-btn {
				width: 100%;
				height: 80rpx;
				background: #FA4D0E;
				color: #fff;
				font-size: 28rpx;
				font-weight: 400;
				border-radius: 16rpx;
				border: none;
				font-family: 'PingFang SC';
				
				&::after {
					border: none;
				}
			}
		}
		
		.total-price {
			padding: 0 22rpx 22rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			
			.price-text {
				font-size: 28rpx;
				color: #333;
				font-family: 'PingFang SC';
				font-weight: 400;
				
				.price-value {
					font-size: 36rpx;
					color: #333;
					font-family: 'PingFang SC';
					font-weight: 400;
				}
			}
			
			.add-cart-btn {
				width: 200rpx;
				height: 80rpx;
				background: #FA4D0E;
				color: #fff;
				font-size: 28rpx;
				font-weight: 400;
				border-radius: 16rpx;
				border: none;
				font-family: 'PingFang SC';
				z-index: 10000; /* 确保按钮在最上层 */
				position: relative; /* 添加定位上下文 */
				margin-right: 0;
				
				&::after {
					border: none;
				}
			}
			
			/* shop-info-line 新样式 */
			.shop-info-line {
				display: flex;
				align-items: center;
				padding: 16rpx 20rpx 0 20rpx;
				font-size: 20rpx;
				color: #333333;
				font-family: 'PingFang SC';
				
				.distance {
					color: #333333;
				}
				
				.divider {
					margin: 0 12rpx;
					color: #ddd;
				}
				
				.sales {
					color: #333333;
				}
			}
		}
	}
}

/* 购物车抽屉弹窗 */
.cart-drawer {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background: rgba(0, 0, 0, 0.5);
	z-index: 998; /* 调整层级低于底部购物车栏 */
	display: flex;
	align-items: flex-end;
	
		.cart-drawer-content {
			width: 100%;
			background: #fff;
			margin-left:  20rpx;
			margin-right: 20rpx;
			border-radius: 20rpx 20rpx 0 0;
			height: 30vh; /* 固定高度以便内部 scroll-view 正常计算高度 */
			min-height: 400rpx;
			display: flex;
			flex-direction: column;
			margin-bottom: 100rpx;
			overflow: hidden; /* 防止内容溢出 */
		
		.cart-drawer-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 30rpx;
			border-bottom: 1rpx solid #f0f0f0;
			
			.cart-drawer-title {
				font-size: 32rpx;
				font-weight: bold;
				color: #333;
			}
			
			.cart-drawer-close {
				font-size: 48rpx;
				color: #999;
				width: 60rpx;
				height: 60rpx;
				display: flex;
				align-items: center;
				justify-content: center;
			}
		}
		
		.cart-items-scroll {
			/* scroll-view 在部分端必须有可计算的高度，使用 flex 填充剩余空间 */
			flex: 1;
			min-height: 0; /* 允许在父容器中正确收缩，保证滚动区域 */
			
			.cart-items-list {
				padding: 0 30rpx;
				
				.cart-item {
					display: flex;
					align-items: center;
					padding: 30rpx 0;
					border-bottom: 1rpx solid #f0f0f0;
					
					&:last-child {
						border-bottom: none;
					}
					
					.cart-item-image {
						width: 120rpx;
						height: 120rpx;
						border-radius: 12rpx;
						margin-right: 20rpx;
						flex-shrink: 0;
					}
					
					.cart-item-info {
						flex: 1;
						margin-right: 20rpx;
						
						.cart-item-title {
							font-size: 28rpx;
							color: #333;
							line-height: 40rpx;
							margin-bottom: 8rpx;
							display: block;
							overflow: hidden;
							text-overflow: ellipsis;
							white-space: nowrap;
						}
						
						.cart-item-spec {
							font-size: 24rpx;
							color: #999;
							margin-bottom: 8rpx;
							display: block;
						}
						
						.cart-item-price {
							font-size: 28rpx;
							color: #fa436a;
							font-weight: bold;
							display: block;
						}
					}
					
					.cart-item-controls {
						display: flex;
						flex-direction: column;
						align-items: flex-end;
						
						.cart-quantity-control {
							display: flex;
							flex-direction: column;
							align-items: center;
							margin-bottom: 16rpx;
							width: 160rpx;
							height: 40rpx;
							position: relative;
							
							.cart-quantity-btn {
								width: 40rpx;
								height: 40rpx;
								border: none;
								display: flex;
								align-items: center;
								justify-content: center;
								font-size: 16rpx;
								color: #333;
								background: transparent;
								position: absolute;
								
								&:first-child {
									top: 0;
									left: 0;
									border-radius: 0;
								}
								
								&:last-child {
									bottom: 0;
									right: 0;
									border-radius: 0;
								}
							}
						
							.cart-quantity-num {
							width: 80rpx;
							height: 80rpx;
								border: none;
								display: flex;
								align-items: center;
								justify-content: center;
								font-size: 32rpx;
								color: #333;
								background: transparent;
								position: absolute;
								top: 50%;
								left: 50%;
								transform: translate(-50%, -50%);
								}
							}
							
						.cart-item-delete {
							font-size: 24rpx;
							color: #fa436a;
							padding: 8rpx 16rpx;
							border: 1rpx solid #fa436a;
							border-radius: 20rpx;
							background: #fff;
						}
					}
				}
			}
		}
	}
}

/* 底部购物车操作栏 */
.bottom-cart-bar {
	position: fixed;
	bottom: 0;
	left: 20rpx;
	right: 20rpx;
	height: 112rpx;
	background: #333333;
	display: flex;
	align-items: center;
	z-index: 999; /* 确保显示在购物车抽屉上方 */
	border-radius: 200rpx;
	margin-bottom: 20rpx;
	
	&.empty {
		background: #333333;
		cursor: default;
	}
	.cart-icon {
		width: 104rpx;
		height: 104rpx;
		margin-right: 20rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
		
		.cart-icon-text {
			font-size: 48rpx;
			color: #fff;
		}
		
		.cart-badge {
			position: absolute;
			top: 32rpx;
			right: 0rpx;
			background: #fa436a;
			color: #fff;
			font-size: 20rpx;
			min-width: 36rpx;
			height: 36rpx;
			border-radius: 16rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			padding: 0 8rpx;
		}
	}
	
	.cart-info {
		flex: 1;
		display: flex;
		align-items: center;
		text-align: center;

		.cart-price {
			font-size: 32rpx;
			color: #ffffff;
			font-weight: 400;
			font-family: 'PingFang SC';
		}
	}

	.cart-empty-text {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		padding-right: 40rpx;

		text {
			font-size: 28rpx;
			color: #FFFFFF;
			opacity: 0.2;
			font-weight: 400;
			font-family: 'PingFang SC';
		}
	}
	
	.cart-action {
		.cart-btn {
			width: 224rpx;
			height: 112rpx;
			flex-shrink: 0;
			border-radius: 200rpx;
			background: #FA4D0E;
			color: #ffffff;
			font-size: 32rpx;
			font-weight: 400;
			border: none;
			display: flex;
			align-items: center;
			justify-content: center;
			line-height: 1;
			font-family: 'PingFang SC';
			opacity: 1;
			
			&.disabled {
				background: #FA4D0E;
				color: #ffffff;
			}
			
			&::after {
				border: none;
			}
		}
	}
}

/* 商品卡片右侧购物车按钮 in-cart 态 */
.product-cart.in-cart .yticon {
  color: #fa436a;
}

/* 悬浮“我的”按钮 */
.floating-mine-btn {
  position: fixed;
  right: 12px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff8a9b, #fa436a);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 16px rgba(250, 67, 106, 0.3);
  z-index: 1000;
}
.floating-mine-btn .mine-icon {
  width: 28px;
  height: 28px;
}

/* 规格加载与价格展示 */
.spec-loading { color: #888; font-size: 24rpx; padding: 12rpx 0; }
.spec-price { color: #999; margin-left: 6rpx; font-size: 22rpx; }

/* 列表商品购物车图标状态 */
.product-cart.in-cart .icon-gouwuche {
  color: #fa436a;
}

/* 团购商品卡片样式 */
.group-buying-card {
	width: 100%;
	background: #ffffff;
	position: relative;
	padding: 20rpx;

	.group-product-main {
		display: flex;
		align-items: flex-start;
		margin-bottom: 20rpx;

		.group-product-image {
			width: 136rpx;
			height: 136rpx;
			margin-right: 20rpx;
			flex-shrink: 0;

			.group-img {
				width: 100%;
				height: 100%;
				border-radius: 16rpx;
			}
		}

		.group-product-details {
			flex: 1;
			padding-top: 8rpx;

			.group-product-title {
				font-size: 32rpx;
				color: #333333;
				font-weight: 400;
				line-height: 44rpx;
				margin-bottom: 12rpx;
				font-family: 'PingFang SC';
				display: -webkit-box;
				-webkit-box-orient: vertical;
				-webkit-line-clamp: 1;
				line-clamp: 1;
				overflow: hidden;
			}

			.group-buying-status {
				display: flex;
				align-items: center;
				margin-bottom: 8rpx;

				.group-status-text {
					display: flex;
					align-items: center;
					font-family: 'PingFang SC';

					.highlight-text {
						color: #FA4D0E;
						font-size: 28rpx;
						font-weight: 400;
					}

					.normal-text {
						color: #333333;
						font-size: 24rpx;
						font-weight: 400;
					}
				}

				.group-user-avatars {
					display: flex;
					align-items: center;
					margin-left: 8rpx;

					.user-avatar {
						width: 32rpx;
						height: 32rpx;
						border-radius: 50%;
						border: 2rpx solid #ffffff;
						margin-left: -6rpx;

						&:first-child {
							margin-left: 0;
						}
					}
				}
			}

			.group-deadline {
				color: #666666;
				font-size: 24rpx;
				font-family: 'PingFang SC';
				font-weight: 400;
			}
		}
	}

	.group-buying-action {
		background: #FFEEE7;
		border-radius: 8rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		position: relative;

		.group-pricing {
			display: flex;
			align-items: baseline;
			margin-left: 8px;
			gap: 8rpx;

			.group-price-label {
				color: #FA4D0E;
				font-size: 24rpx;
				font-family: 'PingFang SC';
				font-weight: 400;
			}

			.group-price-value {
				color: #FA4D0E;
				font-size: 32rpx;
				font-family: 'PingFang SC';
				font-weight: 400;
			}
		}

		.group-action-btn {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 120rpx;
			height: 60rpx;

			.group-btn-img {
				width: 100%;
				height: 100%;
			}
		}
	}

	.group-divider {
		width: 100%;
		height: 2rpx;
		background: #EFEFEF;
		margin-top: 20rpx;
	}
}

/* Figma设计样式覆盖文件 */

/* 店铺容器 */
.shop-container {
	background-color: #ffffff !important;
}

/* 店铺头部卡片 - 根据Figma设计重新设计 */
.shop-header-card {
	background: #ffffff !important;
	padding: 0 !important;
	margin: 0 !important;
	border-radius: 0 !important;
	box-shadow: none !important;
	border-bottom: 1rpx solid #F5F5F5 !important;
	
	.shop-main-info {
		padding: 30rpx 30rpx !important;
		/* 保持组件内默认的店铺头像尺寸与间距，避免与布局冲突 */
		
		.shop-details {
			padding-top: 4rpx !important;
			
			.shop-name {
				font-size: 32rpx !important;
				font-weight: 400 !important;
				color: #323233 !important;
				font-family: 'PingFang SC' !important;
			}
			
			.shop-stats {
				
				.stat-item {
					display: flex !important;
					align-items: center !important;
					margin-right: 32rpx !important;
					
					.stat-icon {
						width: 40rpx !important;
						height: 40rpx !important;
						border-radius: 50% !important;
						padding: 6rpx !important;
					}
						.stat-icon1 {
						width: 40rpx !important;
						height: 40rpx !important;
						border-radius: 50% !important;
						margin-top: 10rpx !important;
						padding: 6rpx !important;
					}
					
					.stat-value {
						font-size: 24rpx !important;
						color: #333333 !important;
						font-family: 'PingFang SC' !important;
					}
				}
			}
			
			.shop-info-line {
				font-size: 20rpx !important;
				color: #333333 !important;
				margin-bottom: 12rpx !important;
				font-family: 'PingFang SC' !important;
				
				.distance, .sales {
					color: #333333 !important;
				}
			}
			
			.shop-address {
				font-size: 24rpx !important;
				color: #333333 !important;
				font-family: 'PingFang SC' !important;
			}
		}
		
		.shop-location-icon {
			right: 20rpx !important;
			top: 20rpx !important;
			width: 112rpx !important;
			height: 164rpx !important;
			display: flex !important;
			flex-direction: column !important;
			align-items: center !important;
			
			.location-img {
				width: 112rpx !important;
				height: 112rpx !important;
				margin-bottom: 12rpx !important;
			}
			
			.phone-section {
				position: relative !important;
				width: 112rpx !important;
				height: 52rpx !important;
				
				.phone-bg {
					width: 100% !important;
					height: 100% !important;
					position: absolute !important;
					top: 0 !important;
					left: 0 !important;
				}
				
				.phone-content {
					position: absolute !important;
					top: 50% !important;
					left: 50% !important;
					transform: translate(-50%, -50%) !important;
					display: flex !important;
					flex-direction: row !important;
					align-items: center !important;
					gap: 4rpx !important;

					.phone-icon {
						width: 20rpx !important;
						height: 20rpx !important;
					}

					.phone-text {
						font-size: 20rpx !important;
						font-family: 'PingFang SC' !important;
					}
				}
			}
		}
	}
	
.delivery-info-bar {
    /* Figma 为白底，仅展示描边圆角标签，无背景高亮 */
    padding: 0 !important;
    border-radius: 8rpx !important;
    margin: 0 20rpx 20rpx 20rpx !important;
		
		.delivery-content {
			display: flex !important;
            flex-wrap: nowrap !important;
            white-space: nowrap !important;
            gap: 10rpx !important;
			
        .delivery-tag, .delivery-desc, .delivery-desc2 {
            font-size: 20rpx !important;
            color: #557DEE !important;
            padding: 4rpx 16rpx !important;
            border: 1rpx solid #557DEE !important;
            border-radius: 40rpx !important;
            font-family: 'PingFang SC' !important;
            background: transparent !important;
            white-space: nowrap !important;
            flex-shrink: 0 !important;
            display: inline-flex !important;
            align-items: center !important;
        }
    }
		
    .btn-check-discount {
        font-size: 20rpx !important;
        color: #557DEE !important;
        padding: 4rpx 16rpx !important;
        border: 1rpx solid #557DEE !important;
        border-radius: 40rpx !important;
        font-family: 'PingFang SC' !important;
        background: transparent !important;
        display: none !important;
    }
}
}

/* 搜索栏 */
.search-section {
    padding: 0 20rpx 20rpx !important;
    
    .search-box {
        background: #F8F8F8 !important;
        border-radius: 40rpx !important;
        padding: 0 32rpx !important;
        height: 64rpx !important;
		width: 600rpx;
        position: relative !important;
        box-shadow: none !important;
        display: flex !important;
        align-items: center !important;
        
        .search-icon {
            width: 24rpx !important;
            height: 24rpx !important;
            margin-right: 20rpx !important;
        }
        
        .search-input {
            flex: 1 !important;
            // padding-right: 88rpx !important; /* 预留右侧“搜索”文字空间 */
            
            &::placeholder {
                color: #999999 !important;
                opacity: 0.89 !important;
                font-family: 'PingFang SC' !important;
            }
        }
        
        /* 右侧“搜索”文字 */
        // &::after {
        //     content: '搜索' !important;
        //     position: absolute !important;
        //     right: 32rpx !important;
        //     font-size: 28rpx !important;
        //     color: #333333 !important;
        //     font-family: 'PingFang SC' !important;
        // }
    }
}

/* 主体内容区域 */
.main-content {
	margin: 0 !important;
	border-radius: 0 !important;
	box-shadow: none !important;
}

/* 左侧分类区域 */
.left-categories {
	width: 216rpx !important;
	background: #F4F4F4 !important;
	border-right: none !important;
	
	.category-scroll {
		.category-item {
			padding: 30rpx 0 !important;
			font-size: 28rpx !important;
			color: rgba(0, 0, 0, 0.62) !important;
			background: #F4F4F4 !important;
			font-family: 'PingFang SC' !important;
			height: 100rpx !important;
			display: flex !important;
			align-items: center !important;
			justify-content: center !important;
			border-bottom: none !important;
			
			&.active {
				background: #ffffff !important;
				color: #000000 !important;
				font-weight: 400 !important;
				
				&::before {
					display: none !important;
				}
			}
		}
	}
}

/* 右侧商品区域 */
.right-products {
	.products-scroll {
		.products-list {
			padding: 0 !important;
			
			.product-item {
				padding: 20rpx !important;
				border-bottom: 2rpx solid #EFEFEF !important;
				align-items: flex-start !important;
				
				.product-image {
					width: 136rpx !important;
					height: 136rpx !important;
					margin-right: 18rpx !important;
					
					image {
						border-radius: 16rpx !important;
					}
					
					.product-tag {
						top: 0 !important;
						left: 106rpx !important;
						width: 32rpx !important;
						height: 32rpx !important;
						background: #FA4D0E !important;
						border-radius: 50% !important;
						display: flex !important;
						align-items: center !important;
						justify-content: center !important;
						padding: 0 !important;
						
						&::after {
							content: '团' !important;
							color: #ffffff !important;
							font-size: 20rpx !important;
							font-family: 'PingFang SC' !important;
						}
					}
				}
				
				.product-info {
					padding-top: 5rpx !important;
					
					.product-title {
						font-size: 32rpx !important;
						color: #333333 !important;
						font-weight: 400 !important;
						line-height: 44rpx !important;
						margin-bottom: 12rpx !important;
						font-family: 'PingFang SC' !important;
					}
					
					.product-price {
						margin-bottom: 12rpx !important;
						
						.price {
							font-size: 24rpx !important;
							color: #666666 !important;
							font-family: 'PingFang SC' !important;
							margin-right: 16rpx !important;
							
						
						}
					}
					
				
				}
				
				
			}
		}
	}
}

/* 底部购物车操作栏 */
.bottom-cart-bar {
	bottom: 0 !important;
	left: 20rpx !important;
	right: 20rpx !important;
	width: auto !important;
	height: 112rpx !important;
	background: #333333 !important;
	border-radius: 200rpx !important;
	margin-bottom: 20rpx !important;
	box-shadow: none !important;
	
	&.empty {
		background: #333333 !important;
	}
	
	.cart-icon {
		width: 104rpx !important;
		height: 104rpx !important;
		margin-right: 20rpx !important;
		
		.cart-icon-img {
			width: 104rpx !important;
			height: 104rpx !important;
		}
		
		
	}
	
	.cart-info {
		text-align: center !important;
		opacity: 1 !important;
		
		.cart-price {
			font-size: 32rpx !important;
			color: #ffffff !important;
			font-weight: 400 !important;
			font-family: 'PingFang SC' !important;
		}
	}
	

}

/* 悬浮"我的"按钮 */
.floating-mine-btn {
	right: 24rpx !important;
	width: 96rpx !important;
	height: 96rpx !important;
	background: #FA4D0E !important;
	flex-direction: column !important;
	box-shadow: 0 12rpx 32rpx rgba(250, 77, 14, 0.3) !important;
	
	.mine-icon {
		width: 36rpx !important;
		height: 36rpx !important;
		margin-bottom: 4rpx !important;
}

/* 关闭不需要的伪元素文本，避免与真实文案重复 */
.right-products .products-scroll .products-list .product-item .product-image .product-tag::after { content: none !important; }
.right-products .products-scroll .products-list .product-item .product-info .product-price .price::before { content: none !important; }
.right-products .products-scroll .products-list .product-item .product-info .product-sales::before { content: none !important; }

	&::after {
		content: '我的' !important;
		color: #ffffff !important;
		font-size: 20rpx !important;
		font-family: 'PingFang SC' !important;
		text-align: center !important;
	}
}

.quantity-control.disabled {
  opacity: 0.6;
  pointer-events: none;
}
.quantity-btn.disabled {
  opacity: 0.4;
}

/* 团购分类的小图标样式 */
.group-buy-svg {
  width: 10px;
  height: 14px;
  /* 使用变量控制颜色 */
  color:  #FA4D0E;
  fill: #FA4D0E;
  flex-shrink: 0;
  aspect-ratio: 5/7;
  margin-right: 8rpx;
}
.category-name-text {
  display: inline-block;
}

/* 价格行内的占位撑满空间，把购物车推到最右侧 */
.product-price .price-spacer {
  flex: 1;
}

/* 保留空格占位渲染（防止被折叠） */
.sales-placeholder {
  white-space: pre;
}

/* 控制“促销价”前缀：默认不显示，仅促销时显示 */
.product-sales::before {
  content: '';
}
.product-sales.promo::before {
  content: '促销价';
  font-size: 28rpx;
}

/* Notice marquee: one-line and auto scroll when overflowing */
.notice-content { flex: 1; overflow: hidden; margin-left: 12rpx; }
.marquee { display: inline-flex; white-space: nowrap; }
.marquee-item { padding-right: 40rpx; }
.marquee.scrolling { animation-name: marqueeX; animation-timing-function: linear; animation-iteration-count: infinite; }
@keyframes marqueeX { from { transform: translateX(0); } to { transform: translateX(-50%); } }
</style>0E;
  fill: #FA4D0E;
  flex-shrink: 0;
  aspect-ratio: 5/7;
  margin-right: 8rpx;
}
.category-name-text {
  display: inline-block;
}

/* 价格行内的占位撑满空间，把购物车推到最右侧 */
.product-price .price-spacer {
  flex: 1;
}

/* 保留空格占位渲染（防止被折叠） */
.sales-placeholder {
  white-space: pre;
}

/* 控制“促销价”前缀：默认不显示，仅促销时显示 */
.product-sales::before {
  content: '';
}
.product-sales.promo::before {
  content: '促销价';
  font-size: 28rpx;
}

/* Notice marquee: one-line and auto scroll when overflowing */
.notice-content { flex: 1; overflow: hidden; margin-left: 12rpx; }
.marquee { display: inline-flex; white-space: nowrap; }
.marquee-item { padding-right: 40rpx; }
.marquee.scrolling { animation-name: marqueeX; animation-timing-function: linear; animation-iteration-count: infinite; }
@keyframes marqueeX { from { transform: translateX(0); } to { transform: translateX(-50%); } }
</style>