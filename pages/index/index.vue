<template>
	<view class="container" v-if="!isRedirecting">
		<!-- 状态栏区域 -->


		<!-- 主内容区域 -->
		<view class="main-content">
			<!-- 背景渐变 -->
			<view class="background-gradient">
				<image src="https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image_1760286905378_bzsx6g8d7.jpg" class="background-image"></image>
			</view>
			
			<!-- 装饰元素 -->
			<!-- <view class="decoration-circle"></view>
			<image src="/assets/CodeBubbyAssets/3212_3246/1.png" class="decoration-image rotate"></image>
			<image src="/assets/CodeBubbyAssets/3212_3246/2.png" class="decoration-image bottom"></image>
			<image src="/assets/CodeBubbyAssets/3212_3246/3.png" class="decoration-image overlay"></image> -->
			
			<!-- 顶部标题区域 -->
			<view class="header-section">
				<image src="/static/images/logo.png" class="logo"></image>
				<view class="search-container">
					<image src="/static/images/大标题.png" class="search-bg"></image>
					<!-- <image src="/assets/CodeBubbyAssets/3212_3246/14.png" class="search-bg blend"></image> -->
				</view>
			</view>

			<!-- 特色介绍区域 -->
			<view class="feature-section">
				<!-- <image src="/assets/CodeBubbyAssets/3212_3246/19.png" class="feature-bg"></image> -->
				<image src="/static/images/副标题.png" class="feature-subtitle"></image>
				<!-- <image src="/assets/CodeBubbyAssets/3212_3246/28.svg" class="feature-icon"></image> -->
			</view>

			<!-- 品牌展示区域 -->
			<!-- <view class="brand-section">
				<image src="/assets/CodeBubbyAssets/3212_3246/22.svg" class="brand-logo"></image>
				<image src="/assets/CodeBubbyAssets/3212_3246/29.svg" class="brand-icon-1"></image>
				<image src="/assets/CodeBubbyAssets/3212_3246/20.svg" class="brand-icon-2"></image>
				<image src="/assets/CodeBubbyAssets/3212_3246/21.svg" class="brand-icon-3"></image>
			</view> -->

			<!-- 搜索框区域 -->
			<view class="search-section">
				<view class="search-box">
					<input
						class="search-input"
						type="text"
						v-model="searchText"
						placeholder="请输入店铺名，例：张伙计卤味"
						placeholder-style="color: rgba(255,255,255,0.8)"
						placeholder-class="ph-white"
						@input="onSearchInput"
						@confirm="handleSearch"
					/>
				</view>

				<!-- 搜索结果列表 -->
				<view v-if="showSearchResults && searchResults.length > 0" class="search-results">
					<view
						v-for="(store, index) in searchResults"
						:key="index"
						class="search-result-item"
						@click="selectStore(store)"
					>
						<view class="store-name">{{ store.companyName }}</view>
					</view>
				</view>

				<!-- 无搜索结果提示 -->
				<view v-if="showSearchResults && searchResults.length === 0 && searchText.trim()" class="no-results">
					暂无相关店铺
				</view>
			</view>

			<!-- 进入店铺按钮 -->
			<view class="enter-shop" @click="goToShop">
				<view class="shop-button">
					<image src="/static/images/按钮.png" class="button-bg-image"></image>
					<view class="button-content">
						<view class="button-icon-1 icon-arrow"></view>
						<view class="button-text">进入店铺</view>
					</view>
				</view>
			</view>

			<!-- 底部信息区域 -->
			<view class="footer-section">
				<view class="footer-text">浏览本地各行业商家，请登录卖达客App。</view>
				<view class="footer-info">卖达客小程序备案号：沪ICP备18024900号-4X<br/>电信增值业务许可证ICP、EDI编号:沪B2-20230238<br/>客服电话021-68186176</view>
				<!-- <image src="/assets/CodeBubbyAssets/3212_3246/26.svg" class="footer-icon"></image> -->
			</view>

			<!-- 底部指示器 -->
			<!-- <view class="bottom-indicator">
				<view class="indicator-bar"></view>
			</view> -->
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				searchText: '有艾便利店',
				searchResults: [],
				showSearchResults: false,
				searchTimer: null,
				isRedirecting: false // 控制页面渲染
			};
		},
		onLoad(options) {
			// 处理扫码进入的scene参数
			uni.removeStorageSync('tableNumber');

			const hasScene = this.handleQRCodeScene(options);


			// 正常进入首页时的初始化逻辑可以在这里添加
		},
		onShow() {
			// 每次进入首页时强制刷新access token
			console.log('进入首页，开始刷新access token...');
			this.refreshAccessToken();
		},
		methods: {
			// 强制刷新access token - 无条件执行
			async refreshAccessToken() {
				try {
					console.log('开始强制刷新access token...');
					
					// 获取当前存储的用户信息
					const userInfo = uni.getStorageSync('userInfo');
					const userId = uni.getStorageSync('userId');
					
					console.log('当前用户信息:', { userInfo: !!userInfo, userId: userId });
					
					// 如果没有用户信息，记录日志但继续尝试刷新
					if (!userInfo || !userId) {
						console.log('未找到用户信息，但仍尝试刷新token');
					}
					
					console.log('强制刷新token，开始静默登录...');
					
					// 尝试使用静默登录方式刷新token
					// #ifdef MP-WEIXIN
					console.log('微信环境，尝试静默登录...');
					try {
						const loginRes = await uni.login();
						console.log('微信登录结果:', loginRes);
						
						// 处理微信登录返回格式：可能是数组[null, {code: 'xxx'}]或直接对象{code: 'xxx'}
						let loginCode = null;
						if (Array.isArray(loginRes)) {
							// 数组格式，取第二个元素
							loginCode = loginRes[1] && loginRes[1].code;
						} else if (loginRes && loginRes.code) {
							// 直接对象格式
							loginCode = loginRes.code;
						}
						
						if (loginCode) {
							console.log('获取微信登录code成功');
							
							// 调用获取openid接口（该接口会返回access_token和用户信息）
							const response = await this.$http.mini_pc.getOpenId({
								code: loginCode
							});
							
							if (response && response.head && response.head.respCode === '0000000') {
								console.log('获取openid成功（强制刷新token）');
								
								// 保存新的access token
								if (response.body && response.body.access_token) {
									this.$http.httpClient.setAccessToken(response.body.access_token);
									console.log('新的access token已保存（强制刷新）');
								}
								
								// 更新用户信息
								if (response.body) {
									this.$utils.storage.setSync('userInfo', response.body);
									const newUserId = response.body.userId || response.body.id || response.body.user_id || response.body.memberId;
									if (newUserId) {
										this.$utils.storage.setSync('userId', newUserId);
									}
									console.log('用户信息已更新（通过getOpenId强制刷新）');
								}
							} else {
								console.log('获取openid失败（强制刷新token失败），可能需要重新登录');
								if (response && response.head) {
									console.log('错误信息:', response.head.respContent);
								}
							}
						} else {
							console.log('获取微信登录code失败，返回格式:', Array.isArray(loginRes) ? '数组格式' : '对象格式');
						}
					} catch (loginError) {
						console.error('微信登录失败:', loginError);
					}
					// #endif
					
					// #ifndef MP-WEIXIN
					// 非微信环境，尝试使用现有token验证
					if (currentToken) {
						console.log('非微信环境，使用现有token');
						// 可以在这里添加token验证逻辑，比如调用一个验证接口
						// 如果验证失败，可以清除token并提示用户重新登录
					} else {
						console.log('非微信环境且无token，无法刷新');
					}
					// #endif
					
				} catch (error) {
					console.error('刷新access token失败:', error);
					// 静默处理错误，不影响页面正常功能
				}
			},
			
			// 处理微信小程序扫码进入的scene参数
			handleQRCodeScene(options) {
				// 获取scene参数
				let scene = options.scene || options.q || '';

				console.log('首页接收到的参数:', options);
				console.log('scene原始值:', scene);

				if (!scene) {
					console.log('未检测到scene参数，正常加载首页');
					return false;
				}

				// scene参数需要进行解码
				// 微信小程序通过二维码进入时，scene会被URL编码
				try {
					// 尝试解码scene参数
					scene = decodeURIComponent(scene);
					console.log('解码后的scene:', scene);

					// scene格式可能是: shopId=123456 或直接是 123456 或 shopId_shopName格式
					let shopId = '';
					let shopName = '';

					// 检查是否是shopId_shopName格式
					if (scene.includes('_')) {
						const parts = scene.split('_');
						shopId = parts[0];
						shopName = decodeURIComponent(parts[1]);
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
					} else {
						// 直接使用scene作为shopId
						shopId = scene;
					}

					console.log('解析出的shopId:', shopId, 'shopName:', shopName);

					if (shopId) {
						// 不再直接跳转，而是获取店铺信息并填充搜索框
						this.fetchShopInfoAndFillSearch(shopId, shopName);
						return true; // 返回true表示处理了scene参数
					}
				} catch (error) {
					console.error('解析scene参数失败:', error);
					uni.showToast({
						title: '二维码参数解析失败',
						icon: 'none'
					});
				}

				return false;
			},

			// 获取店铺信息并填充搜索框
			async fetchShopInfoAndFillSearch(shopId, shopName) {
				try {
					// 如果已经有店铺名称，直接使用
					if (shopName) {
						this.searchText = shopName;
						// 显示搜索结果
						this.showSearchResults = true;
						this.searchResults = [{
							userId: shopId,
							companyName: shopName
						}];
						return;
					}

					// 否则调用接口获取店铺信息
					const requestData = {
						sellerId: shopId,
						latitude: '30.29187774658203', // 默认纬度
						longitude: '120.08363342285156', // 默认经度
						userId: uni.getStorageSync('userId') || '1098828115548966912'
					};
					
					const response = await this.$http.store.getStoreBaseInfo(requestData);

					if (response && response.head && response.head.respCode === '0000000') {
						const storeInfo = response.body.data;
						if (storeInfo) {
							this.searchText = storeInfo.storeName || storeInfo.name || '未知店铺';
							// 显示搜索结果
							// this.showSearchResults = true;
							this.searchResults = [{
								userId: shopId,
								companyName: this.searchText
							}];
						} else {
							uni.showToast({
								title: '未找到对应店铺',
								icon: 'none'
							});
							this.isRedirecting = false;
						}
					} else {
						uni.showToast({
							title: '获取店铺信息失败',
							icon: 'none'
						});
						this.isRedirecting = false;
					}
				} catch (error) {
					console.error('获取店铺信息失败:', error);
					uni.showToast({
						title: '网络错误，请重试',
						icon: 'none'
					});
					this.isRedirecting = false;
				}
			},

			// 跳转到店铺页面
			goToShop() {
				// 如果搜索结果中有店铺，则跳转到第一个店铺
				if (this.searchResults && this.searchResults.length > 0 && this.searchResults[0].userId) {
					uni.navigateTo({
						url: `/pages/shop/shop?shopId=${this.searchResults[0].userId}`
					});
				} else {
					// 否则跳转到默认店铺页面
					uni.navigateTo({
						url: '/pages/shop/shop'
					});
				}
			},

			// 实时搜索输入处理（带防抖）
			onSearchInput(e) {
				const value = e.detail.value;
				this.searchText = value;

				// 清除之前的定时器
				if (this.searchTimer) {
					clearTimeout(this.searchTimer);
				}

				// 如果输入为空，隐藏搜索结果
				if (!value.trim()) {
					this.showSearchResults = false;
					this.searchResults = [];
					return;
				}

				// 设置防抖，500ms后执行搜索
				this.searchTimer = setTimeout(() => {
					this.searchStores(value);
				}, 500);
			},

			// 搜索店铺
			async searchStores(companyName) {
				try {
					// 判断是否是纯数字，如果是则使用userId搜索，否则使用companyName搜索
					let requestData = {};
					if (/^\d+$/.test(companyName)) {
						requestData.userId = companyName;
					} else {
						requestData.companyName = companyName;
					}
					
					const response = await this.$http.store.searchStore(requestData);

					// 根据API响应格式调整数据解析
					if (response && response.head && response.head.respCode === '0000000') {
						this.searchResults = response.body || [];
						this.showSearchResults = true;
					} else {
						this.searchResults = [];
						this.showSearchResults = true;
						console.error('搜索失败:', response.head ? response.head.respMsg : '未知错误');
					}
				} catch (error) {
					console.error('搜索请求失败:', error);
					this.searchResults = [];
					this.showSearchResults = true;
				}
			},

			// 选择店铺
			selectStore(store) {
				this.showSearchResults = false;

				// 直接跳转到店铺详情页面
				if (store.userId) {
					uni.navigateTo({
						url: `/pages/shop/shop?shopId=${store.userId}`
					});
				}
			},

			// 处理搜索确认
			handleSearch() {
				if (this.searchText.trim()) {
					this.searchStores(this.searchText.trim());
				}
			}
		},

		// 页面卸载时清除定时器
		beforeDestroy() {
			if (this.searchTimer) {
				clearTimeout(this.searchTimer);
			}
		}
	}
</script>

<style lang="scss">
	page {
		background: white;
		height: 100vh;
		overflow: hidden;
	}

	.container {
		width: 100%;
		height: 100%;
		position: relative;
	}

	/* 状态栏样式 */
	.status-bar {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 44px;
		z-index: 1000;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0 20px;

		.time {
			font-size: 14px;
			font-weight: 600;
			color: rgba(255, 255, 255, 0.85);
			background: rgba(255, 255, 255, 0.85);
			-webkit-background-clip: text;
			-webkit-text-fill-color: transparent;
			background-clip: text;
		}

		.status-icons {
			display: flex;
			gap: 8px;

			.status-icon {
				width: 20px;
				height: 20px;
			}
		}
	}

	/* 主内容区域 */
	.main-content {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
	}

	/* 背景图片 */
	.background-gradient {
		position: absolute;
		width: 100%;
		height: 100%;
		z-index: 1;
	}

	.background-image {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* 装饰元素 */
	.decoration-circle {
		position: absolute;
		width: 394px;
		height: 293px;
		left: 35%;
		top: 40%;
		background: #FFE8DC;
		border-radius: 9999px;
		filter: blur(90px);
		transform: translate(-50%, -50%);
		z-index: 2;
	}

	.decoration-image {
		position: absolute;
		z-index: 3;

		&.rotate {
			width: 376px;
			height: 376px;
			left: 81%;
			top: 30%;
			transform: rotate(39deg);
			mix-blend-mode: screen;
		}

		&.bottom {
			width: 561px;
			height: 263px;
			left: 13%;
			top: 46%;
		}

		&.overlay {
			width: 608px;
			height: 316px;
			left: 0;
			top: 0;
			opacity: 0.43;
		}
	}

	/* 头部区域 */
	.header-section {
		position: absolute;
		width: 100%;
		height: 94px;
		top: 10%;
		z-index: 4;

		.logo {
			width: 95px;
			height: 32px;
			position: absolute;
			left: 50%;
			top: 0;
			transform: translateX(-50%);
		}

		.search-container {
			position: absolute;
			width: 90%;
			height: 44px;
			left: 50%;
			top: 53%;
			transform: translateX(-50%);

			.search-bg {
				width: 100%;
				height: 100%;
				position: absolute;

				&.blend {
					mix-blend-mode: soft-light;
				}
			}
		}
	}

	/* 特色介绍区域 */
	.feature-section {
		position: absolute;
		width: 312px;
		height: 92px;
		left: 50%;
		transform: translateX(-50%);
		top: 22%;
		z-index: 4;

		.feature-bg {
			width: 298px;
			height: 92px;
			position: absolute;
			left: 50%;
			transform: translateX(-50%);
		}

		.feature-subtitle {
			width: 298px;
			height: 92px;
			position: absolute;
			left: 50%;
			transform: translateX(-50%);
			object-fit: contain;
		}

		.feature-text {
			position: absolute;
			left: 27%;
			top: 10%;
			font-size: 14px;
			font-family: TBMCYXT;
			font-weight: 400;
			text-align: center;
			background: #831E00;
			-webkit-background-clip: text;
			-webkit-text-fill-color: transparent;
			background-clip: text;
			line-height: 1.4;
		}

		.feature-icon {
			position: absolute;
			left: 0;
			top: 0;
		}
	}

	/* 主视觉区域 */
	.hero-section {
		position: absolute;
		width: 262px;
		height: 149px;
		left: 24%;
		top: 33%;
		z-index: 4;

		.hero-image {
			width: 138px;
			height: 116px;
			position: absolute;
			left: 11%;
			top: 6%;
		}

		.hero-highlight {
			width: 34px;
			height: 116px;
			position: absolute;
			left: 30%;
			top: 0;
			background: #FFFAED;
			border-radius: 9999px;
			filter: blur(25px);
			transform: rotate(42deg);
			opacity: 0.8;
		}

		.hero-icon-1 {
			position: absolute;
			left: 52%;
			top: 36%;
		}

		.hero-icon-2 {
			position: absolute;
			left: 45%;
			top: 62%;
		}

		.hero-overlay {
			width: 131px;
			height: 51px;
			position: absolute;
			left: 51%;
			top: 49%;
			transform: rotate(11deg);
			mix-blend-mode: screen;
		}
	}

	/* 品牌展示区域 */
	.brand-section {
		position: absolute;
		width: 301px;
		height: 88px;
		left: 14%;
		top: 46%;
		z-index: 4;

		.brand-logo {
			position: absolute;
			left: 29%;
			top: 0;
		}

		.brand-icon-1 {
			position: absolute;
			left: 0;
			top: 23%;
		}

		.brand-icon-2 {
			position: absolute;
			left: 85%;
			top: 53%;
		}

		.brand-icon-3 {
			position: absolute;
			left: 3%;
			top: 33%;
		}
	}

	/* 搜索框区域 */
	.search-section {
		position: absolute;
		width: 327px;
		height: 56px;
		left: 50%;
		transform: translateX(-50%);
		top: 61%;
		z-index: 10000;

		.search-box {
			width: 100%;
			height: 100%;
			position: relative;

			&::before {
				content: '';
				position: absolute;
				width: 100%;
				height: 100%;
				background: linear-gradient(90deg, #FC8761 0%, rgba(252, 135, 97, 0.49) 100%);
				box-shadow: 0px 1.75px 3px rgba(0, 0, 0, 0.70);
border-radius: 12.5px;
border: 2.75px solid #FFF2DB;
				outline: 2.75px linear-gradient(180deg, rgba(255, 242, 219, 1) 0%, rgba(255, 246, 166, 1) 100%) solid;
				backdrop-filter: blur(20px);
				z-index: 1;
			}

			.search-input {
				position: absolute;
				width: 100%;
				height: 100%;
				left: 0;
				top: 0;
				font-size: 16px;
				font-family: PingFang SC;
				font-weight: 400;
				text-align: center;
				color: white;
				background: transparent;
				border: none;
				outline: none;
				z-index: 2;
				padding: 0 20px;
				box-sizing: border-box;
			}
			
			.uni-input-placeholder {
				/* H5/其他平台可能生效；mp-weixin请用 placeholder-style/placeholder-class */
				color: rgba(255,255,255,0.8);
			}

			/* mp-weixin 占位符样式（配合 placeholder-class） */
			.ph-white {
				color: rgba(255,255,255,0.8) !important;
			}
		}

		/* 搜索结果列表 */
		.search-results {
			position: absolute;
			top: 100%;
			left: 0;
			right: 0;
			background: #FFFFFF;
			border-radius: 8px;
			margin-top: 8px;
			max-height: 300px;
			overflow-y: auto;
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
			z-index: 99999;
		}

		.search-result-item {
			padding: 12px 16px;
			border-bottom: 1px solid rgba(0, 0, 0, 0.1);

			&:last-child {
				border-bottom: none;
			}

			&:active {
				background: rgba(252, 135, 97, 0.1);
			}

			.store-name {
				font-size: 16px;
				font-weight: 500;
				color: #333333;
				margin-bottom: 4px;
			}

			.store-info {
				font-size: 12px;
				color: #666666;
			}
		}

		/* 无搜索结果提示 */
		.no-results {
			position: absolute;
			top: 100%;
			left: 0;
			right: 0;
			background: rgba(255, 255, 255, 0.95);
			backdrop-filter: blur(10px);
			border-radius: 8px;
			margin-top: 8px;
			padding: 20px;
			text-align: center;
			color: #999;
			font-size: 14px;
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
			z-index: 99999;
		}
	}

	/* 进入店铺按钮 */
	.enter-shop {
		position: absolute;
		width: 90px;
		height: 90px;
		left: 50%;
		transform: translateX(-50%);
		top: 71%;
		z-index: 4;

		.shop-button {
			width: 100%;
			height: 100%;
			display: flex;
			align-items: center;
			justify-content: center;
			position: relative;
		}

		.button-bg-image {
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			object-fit: cover;
			z-index: 1;
		}

		.button-content {
			margin-top: -15px;
			position: relative;
			z-index: 2;
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 4px;
		}

		.button-icon-1 {
			width: 22px;
			height: 22px;
		}

		/* 使用 Base64 SVG 作为背景，兼容微信小程序 */
		.icon-arrow {
			background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMiIgaGVpZ2h0PSIyMiIgdmlld0JveD0iMCAwIDIyIDIyIiBmaWxsPSJub25lIj4KICA8cGF0aCBvcGFjaXR5PSIwLjciIGQ9Ik0xMS40NTgzIDEyLjIwODVWOS43OTE1TDIuNzk3MDQgOS43OTE1QzIuNTMwMDUgOS43OTE1IDIuMjc0IDkuODk3NTYgMi4wODUyMSAxMC4wODY0QzEuODk2NDIgMTAuMjc1MSAxLjc5MDM2IDEwLjUzMTIgMS43OTAzNiAxMC43OTgyVjExLjIwMThDMS43OTAzNiAxMS40Njg4IDEuODk2NDIgMTEuNzI0OSAyLjA4NTIxIDExLjkxMzZDMi4yNzQgMTIuMTAyNCAyLjUzMDA1IDEyLjIwODUgMi43OTcwNCAxMi4yMDg1TDExLjQ1ODMgMTIuMjA4NVoiIGZpbGw9IndoaXRlIi8+CiAgPHBhdGggZD0iTTEyLjk5MzEgMTYuMDk1TDE5Ljc1NDcgMTEuOTI1N0MxOS45MDAxIDExLjgzNjEgMjAuMDIwMyAxMS43MTExIDIwLjEwNDEgMTEuNTYyMkMyMC4xODc5IDExLjQxMzQgMjAuMjMyNCAxMS4yNDU3IDIwLjIzMzUgMTEuMDc0OUMyMC4yMzQ2IDEwLjkwNDEgMjAuMTkyMiAxMC43MzU5IDIwLjExMDMgMTAuNTg2QzIwLjAyODUgMTAuNDM2MSAxOS45MDk4IDEwLjMwOTUgMTkuNzY1NSAxMC4yMTgxTDEzLjAwNCA1LjkzNjM3QzEyLjg1MTcgNS44Mzk4NCAxMi42NzYzIDUuNzg1OTggMTIuNDk2MSA1Ljc4MDQxQzEyLjMxNTkgNS43NzQ4MyAxMi4xMzc1IDUuODE3NzYgMTEuOTc5NiA1LjkwNDdDMTEuODIxNiA1Ljk5MTYzIDExLjY4OTkgNi4xMTkzOSAxMS41OTgyIDYuMjc0NjJDMTEuNTA2NiA2LjQyOTg1IDExLjQ1ODIgNi42MDY4NiAxMS40NTgzIDYuNzg3MTVMMTEuNDU4MyAxNS4yMzgyQzExLjQ1ODEgMTUuNDE3NCAxMS41MDU4IDE1LjU5MzQgMTEuNTk2NCAxNS43NDgxQzExLjY4NzEgMTUuOTAyNyAxMS44MTczIDE2LjAzMDQgMTEuOTczOCAxNi4xMTc5QzEyLjEzMDIgMTYuMjA1MyAxMi4zMDcyIDE2LjI0OTQgMTIuNDg2NCAxNi4yNDU2QzEyLjY2NTYgMTYuMjQxOCAxMi44NDA1IDE2LjE5MDIgMTIuOTkzMSAxNi4wOTYyVjE2LjA5NVoiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPg==');
			background-size: contain;
			background-repeat: no-repeat;
			background-position: center;
			display: block;
		}

		.button-text {
			font-size: 12px;
			font-family: PingFang SC;
			font-weight: 400;
			color: white;
			line-height: 1;
		}
	}

	/* 底部信息区域 */
	.footer-section {
		position: absolute;
		width: 100%;
		bottom: 8%;
		left: 0;
		z-index: 4;
		text-align: center;

		.footer-text {
			font-size: 12px;
			font-family: PingFang SC;
			font-weight: 400;
			color: white;
			margin-bottom: 8px;
		}

		.footer-info {
			font-size: 10px;
			font-family: PingFang SC;
			font-weight: 400;
			color: white;
			opacity: 0.8;
			line-height: 1.4;
		}

		.footer-icon {
			position: absolute;
			left: 5%;
			top: 92%;
		}
	}

	/* 底部指示器 */
	.bottom-indicator {
		position: absolute;
		width: 100%;
		height: 34px;
		bottom: 0;
		left: 0;
		z-index: 4;

		.indicator-bar {
			width: 134px;
			height: 5px;
			background: rgba(255, 255, 255, 0.85);
			border-radius: 2.50px;
			margin: 0 auto;
			margin-top: 15px;
		}
	}
</style>
