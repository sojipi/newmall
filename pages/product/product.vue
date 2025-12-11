<template>
	<view class="container">
		<view class="carousel">
			<swiper indicator-dots circular=true duration="400">
				<swiper-item class="swiper-item" v-for="(item,index) in imgList" :key="index">
					<view class="image-wrapper">
						<image
							:src="item.src" 
							class="loaded" 
							mode="aspectFill"
						></image>
					</view>
				</swiper-item>
			</swiper>
		</view>
		
		<view class="introduce-section">
			<!-- 团购商品价格展示 -->
			<view v-if="productInfo.isGroupBuying === 1" class="group-buying-section">
				<view class="group-price-section">
					<view class="group-price-badge">团购价</view>
					<view class="group-price">
						<text class="price-tip">¥</text>
						<text class="price">{{getGroupBuyingPrice()}}</text>
						<text class="price-unit">/件</text>
					</view>
					<text class="original-price" v-if="productInfo.price">¥{{productInfo.price.replace('¥', '').replace(' /份', '')}}</text>
				</view>
				<view class="group-info">
					<view class="group-status">
						<text class="group-status-text">
							<text class="highlight-text">{{(productInfo.groupBuying && productInfo.groupBuying.count) || 3}}人成团</text>
							<text class="normal-text">/{{(productInfo.groupBuying && productInfo.groupBuying.groupBuyingNum) || 5}}人开团</text>
						</text>
						<view class="group-user-avatars" v-if="productInfo.gbOrderList && productInfo.gbOrderList.length > 0">
							<image
								v-for="(user, index) in productInfo.gbOrderList.slice(0, 3)"
								:key="index"
								:src="getValidAvatarUrl(user.userAvatar || user.avatar || user.headImg)"
								mode="aspectFill"
								class="user-avatar"
							></image>
						</view>
					</view>
				</view>
				<view class="countdown-section">
					<text class="countdown-label">距结束：</text>
					<view class="countdown-time-container" v-html="formatCountdownWithStyle()"></view>
				</view>
			</view>

			<!-- 普通商品价格展示 -->
			<view v-else class="price-box">
				<text class="price-tip">¥</text>
				<text class="price">{{productInfo.promotionPrice ? productInfo.promotionPrice.replace('¥', '') : (productInfo.price ? productInfo.price.replace('原价:¥', '') : '0')}}</text>
				<text class="price-unit"></text>
				<text class="m-price" v-if="productInfo.promotionPrice && productInfo.price">{{productInfo.price.replace('原价:¥', '')}}</text>
			</view>

			<view class="title-row">
				<view class="pickup-badge" v-if="productInfo.isGroupBuying === 1 && productInfo.groupBuying && productInfo.groupBuying.storePickup">到店自取</view>
				<text class="title">{{productInfo.commodityName}}</text>
			</view>

			<!-- 修改bot-row部分，显示品牌和型号 -->
			<view class="bot-row" v-if="productInfo.commodityBrand || productInfo.commodityModel">
				<view class="brand-model-item">
					<text class="label">品牌：</text>
					<text class="value">{{productInfo.commodityBrand}}</text>
				</view>
				<view class="brand-model-item type-model">
					<text class="label">型号：</text>
					<text class="value">{{productInfo.commodityModel}}</text>
				</view>
			</view>
		</view>
		
		<view class="detail-desc">
			<view class="d-header">
				<text>商品详情</text>
			</view>
			<rich-text :nodes="desc"></rich-text>
		</view>
		
		<!-- 类似商品 -->
		<view class="similar-products" v-if="similarProducts && similarProducts.length > 0">
			<view class="section-header">
				<text class="section-title">类似商品</text>
			</view>
			<view class="products-grid">
				<view
					class="product-item"
					v-for="(item, index) in similarProducts"
					:key="index"
					:class="{ 'group-buying-item': item.isGroupBuying == 1 }"
					@click="goToProductDetail(item.id)"
				>
					<!-- 团购商品样式 -->
					<template v-if="item.isGroupBuying == 1">
						<view class="group-buying-card">
							<view class="group-product-image">
								<image :src="item.fileUrl" mode="aspectFill" class="group-img"></image>
							</view>
							<view class="group-product-info">
								<text class="group-product-name">{{ item.commodityName }}</text>
								<view class="group-buying-status">
									<text class="group-status-text">
										<text class="highlight-text">{{ (item.groupBuying && item.groupBuying.count) || 5 }}人成团</text>
										<text class="normal-text">/{{ (item.groupBuying && item.groupBuying.groupBuyingNum) || 3 }}人开团</text>
									</text>
									<view class="group-user-avatars" v-if="item.gbOrderList && item.gbOrderList.length > 0">
										<image
											v-for="(user, userIndex) in item.gbOrderList.slice(0, 3)"
											:key="userIndex"
											:src="getValidAvatarUrl(user.userAvatar || user.avatar || user.headImg)"
											mode="aspectFill"
											class="user-avatar"
										></image>
									</view>
								</view>
								<text class="group-deadline">截至：{{ formatGroupDeadline(item.groupBuying && item.groupBuying.endTime) }}</text>
								<view class="group-buying-action" @click.stop="handleSimilarGroupBuying(item)">
									<text class="group-price-value">¥{{ getGroupBuyingPrice(item) }}</text>
									<view class="group-action-btn">
										<image src="/static/icons/Group.png" mode="aspectFit" class="group-btn-img"></image>
									</view>
								</view>
							</view>
						</view>
					</template>

					<!-- 普通商品样式 -->
					<template v-else>
						<image
							:src="item.fileUrl"
							class="product-image"
							mode="aspectFill"
						></image>
						<view class="product-info">
							<text class="product-name">{{ item.commodityName }}</text>
						</view>
					</template>
				</view>
			</view>
		</view>
		
		<!-- 底部操作菜单 -->
		<view class="page-bottom">
			<navigator url="/pages/index/index" open-type="switchTab" class="p-b-btn">
				<image src="/static/icons/shop.png" class="shop-icon"></image>
				<text>店铺</text>
			</navigator>
			
			
			
			<view class="action-btn-group">
				<button v-if="productInfo.isGroupBuying !== 1" type="primary" class=" action-btn no-border add-cart-btn" @click="addToCartMode">加入购物车</button>

				<button type="primary" class=" action-btn no-border buy-now-btn" @click="buyNow">
					{{productInfo.isGroupBuying === 1 ? '拼团购买' : '立即购买'}}
				</button>
			</view>
		</view>
		
		
		<!-- 规格-模态层弹窗 -->
		<view 
			class="popup spec" 
			:class="specClass"
			@touchmove.stop.prevent="stopPrevent"
			@click="toggleSpec"
		>
			<!-- 遮罩层 -->
			<view class="mask"></view>
			<view class="layer attr-content" @click.stop="stopPrevent">
				<view class="a-t">
					<image :src="productInfo.commodityMainImage"></image>
					<view class="right">
						<text class="title">{{ productInfo.commodityName }}</text>
						<text class="price">{{selectedSpec.specPrice || (productInfo.promotionPrice ? productInfo.promotionPrice.replace('¥', '') : (productInfo.price ? productInfo.price.replace('原价:¥', '') : '0'))}}/份</text>
	<!-- 数量选择 -->
	<view class="quantity-section" v-if="productInfo.isGroupBuying !== 1">
					<view class="quantity-control">
						<image src="/static/icons/minus-circle-filled.svg" class="quantity-btn" @click="decreaseQuantity"></image>
						<text class="quantity-num">{{ quantity }}</text>
						<image src="/static/icons/add-circle.svg" class="quantity-btn" @click="increaseQuantity"></image>
					</view>
				</view>

				<!-- 团购商品固定数量显示 -->
				<view class="quantity-section" v-else>
					<view class="quantity-label">数量</view>
					<view class="fixed-quantity">
						<text class="quantity-num">1</text>
					</view>
				</view>
									
					</view>
				</view>
			
				<view class="divider"></view>
				
				
				
				<view class="attr-list">
					<text>选择规格</text>
					<view class="item-list">
						<text 
							v-for="(item, index) in specChildList" 
							:key="index"
							class="tit"
							:class="{selected: item.selected}"
							@click="selectSpec(index)"
						>
							{{item.specName}}
						</text>
					</view>
				</view>
				
				<!-- 显示goodsParam参数 -->
				<view 
					v-for="(paramGroup, paramIndex) in goodsParamList" 
					:key="paramIndex" 
					class="attr-list"
				>
					<text>{{paramGroup.paramName}}</text>
					<view class="item-list">
						<text 
							v-for="(paramValue, valueIndex) in paramGroup.paramContent" 
							:key="valueIndex"
							class="tit"
							:class="{selected: isSelectedParam(paramGroup.paramName, paramValue)}"
							@click="selectParam(paramGroup.paramName, paramValue)"
						>
							{{paramValue}}
						</text>
					</view>
				</view>
				<!-- 显示已选规格 -->
				<view class="selected-specs" v-if="getSelectedSpecsText">
					已选规格：{{ getSelectedSpecsText }}
				</view>
				
				<!-- 总价 -->
				<view class="total-price-row">
					<view class="total-price">
						<text class="price-text"><text class="price-value">￥{{ calculateTotalPrice() }}</text></text>
					</view>
					<button class="btn add-cart-btn" @click.stop="handleConfirmAction">
						{{getConfirmButtonText()}}
					</button>
				</view>
				
			</view>
		</view>
		<!-- 分享 -->
		<share 
			ref="share" 
			:contentHeight="580"
			:shareList="shareList"
		></share>
	</view>
</template>

<script>
	import share from '@/components/share';
	import { getCommodityDetails } from '@/api/product.js';
	export default{
		components: {
			share
		},
		data() {
			return {
				specClass: 'none',
				specSelected:[],
				selectedSpec: {}, // 当前选中的规格
				selectedParams: {}, // 当前选中的参数
				quantity: 1, // 商品数量
				buyNowMode: false, // 立即购买模式标识

				favorite: true,
				shareList: [],
				productInfo: {}, // 商品信息
				imgList: [],
				desc: '',
				specList: [
					{
						id: 1,
						name: '规格',
					}
				],
				specChildList: [],
				goodsParamList: [], // 商品参数列表
				similarProducts: [], // 类似商品列表
				countdownTimer: null // 倒计时定时器
			};
		},
		async onLoad(options){
			// 从地址栏获取商品ID参数
			const productId = options.id || '488021212526678016';
			
			// 获取商品详情
			await this.loadProductDetails(productId);

			// 测试时加载本地数据
			if (productId === 'test-group-buying') {
				await this.loadTestGroupBuyingData();
			}
			
			//规格 默认选中第一条
			this.specList.forEach(item=>{
				for(let cItem of this.specChildList){
					if(cItem.pid === item.id){
						this.$set(cItem, 'selected', true);
						this.specSelected.push(cItem);
						this.selectedSpec = cItem;
						break; //forEach不能使用break
					}
				}
			})
			
			// 初始化商品参数选中状态
			this.selectedParams = {};
			if (this.goodsParamList && this.goodsParamList.length > 0) {
				this.goodsParamList.forEach(paramGroup => {
					// 默认不选中任何参数，或者可以默认选中第一个参数值
					this.$set(this.selectedParams, paramGroup.paramName, '');
				});
			}
			
			// 初始化数量
			this.quantity = 1;
			
			this.shareList = await this.$api.json('shareList');

			// 如果是团购商品，启动倒计时
			if (this.productInfo.isGroupBuying === 1) {
				this.startCountdown();
			}
		},

		onUnload() {
			// 清除倒计时定时器
			if (this.countdownTimer) {
				clearInterval(this.countdownTimer);
			}
		},
		computed: {
			// 获取已选规格文本
			getSelectedSpecsText() {
				const specs = [];
				// 添加规格
				if (this.selectedSpec && this.selectedSpec.specName) {
					specs.push(this.selectedSpec.specName);
				}
				// 添加参数
				for (const paramName in this.selectedParams) {
					const paramValue = this.selectedParams[paramName];
					if (paramValue) {
						specs.push(paramValue);
					}
				}
				return specs.join('、');
			}
		},
		methods: {
			// 获取商品详情
			async loadProductDetails(id) {
				try {
					const res = await getCommodityDetails({
						id: id,
						userId: this.getUserId() // 需要实现获取用户ID的方法
					});
					
					if (res && res.head && res.head.respCode === '0000000') {
						this.productInfo = res.body.data;
						
						// 处理图片列表
						this.imgList = this.productInfo.fileList.map(item => {
							return { src: item.url };
						});
						
						// 处理规格列表
						if (this.productInfo.specList) {
							this.specChildList = this.productInfo.specList.map((item, index) => {
								return {
									id: item.id || index, // 使用接口返回的id，如果没有则使用index
									pid: 1, // 对应specList中的id
									name: item.specName,
									specName: item.specName,
									specPrice: item.specPrice,
									specInventory: item.specInventory,
									selected: false
								};
							});
						}
						
						// 处理商品参数(goodsParam)
						if (this.productInfo.goodsParam) {
							this.goodsParamList = this.productInfo.goodsParam;
						}
						
						// 处理描述信息中的多张图片
						let descHtml = '';
						if (this.productInfo.commodityCarouselImage) {
							// 拆分逗号分隔的图片URL
							const imageUrls = this.productInfo.commodityCarouselImage.split(',');
							// 为每张图片生成HTML
							imageUrls.forEach(url => {
								if (url.trim()) { // 确保URL不为空
									descHtml += `
										<div style="width:100%">
											<img style="width:100%;display:block;" src="${url.trim()}" />
										</div>
									`;
								}
							});
						}
						this.desc = descHtml;
						
						// 处理类似商品列表
						if (this.productInfo.commodityList) {
							this.similarProducts = this.productInfo.commodityList;
						}
					}
				} catch (error) {
					console.error('获取商品详情失败:', error);
					this.$api.msg('获取商品详情失败');
				}
			},
			
			// 获取用户ID的模拟方法
			getUserId() {
				// 实际项目中应该从登录信息中获取
				return 'user123';
			},
			
			//规格弹窗开关
			toggleSpec() {
				if(this.specClass === 'show'){
					this.specClass = 'hide';
					setTimeout(() => {
						this.specClass = 'none';
					}, 250);
				}else if(this.specClass === 'none'){
					this.specClass = 'show';
				}
			},

			// 加入购物车模式
			addToCartMode() {
				this.buyNowMode = false; // 设置为购物车模式
				this.toggleSpec(); // 显示规格弹窗
			},

			// 立即购买
			buyNow() {
				this.buyNowMode = true; // 设置立即购买模式
				this.toggleSpec(); // 显示规格弹窗
			},

			// 获取确认按钮文本
			getConfirmButtonText() {
				if (this.productInfo.isGroupBuying === 1) {
					return '立即开团';
				} else if (this.buyNowMode) {
					return '立即购买';
				} else {
					return '确定';
				}
			},

			// 处理确认操作
			handleConfirmAction() {
				if (this.productInfo.isGroupBuying === 1) {
					// 团购商品
					this.goToGroupCheckout();
				} else if (this.buyNowMode) {
					// 立即购买
					this.goToDirectCheckout();
				} else {
					// 加入购物车
					this.addToCart();
				}
			},
			//选择规格
			selectSpec(index){
				//清除specSelected之前数据
				this.specSelected=[];
				//设置当前选中规格
				this.specChildList.forEach(item=>{
					item.selected = false;
				})
				this.specChildList[index].selected = true;
				this.specSelected.push(this.specChildList[index]);
				this.selectedSpec = this.specChildList[index];
			},
			
			// 选择商品参数
			selectParam(paramName, paramValue) {
				// 如果当前参数已选中，则取消选中
				if (this.selectedParams[paramName] === paramValue) {
					this.$set(this.selectedParams, paramName, '');
				} else {
					// 否则设置为选中状态
					this.$set(this.selectedParams, paramName, paramValue);
				}
			},
			
			// 判断参数是否被选中
			isSelectedParam(paramName, paramValue) {
				return this.selectedParams[paramName] === paramValue;
			},
			
			// 增加数量
			increaseQuantity() {
				this.quantity++;
			},
			
			// 减少数量
			decreaseQuantity() {
				if (this.quantity > 1) {
					this.quantity--;
				}
			},
			
			// 计算总价
			calculateTotalPrice() {
				const price = parseFloat(this.selectedSpec.specPrice ||
					(this.productInfo.promotionPrice ? this.productInfo.promotionPrice.replace('¥', '') :
					(this.productInfo.price ? this.productInfo.price.replace('原价:¥', '') : '0')));

				// 团购商品固定数量为1
				const quantity = this.productInfo.isGroupBuying === 1 ? 1 : this.quantity;
				const total = price * quantity;
				return total.toFixed(2);
			},
			
			// 获取已选规格文本
			getSelectedSpecsText() {
				const specs = [];
				// 添加规格
				if (this.selectedSpec.specName) {
					specs.push(this.selectedSpec.specName);
				}
				// 添加参数
				for (const paramName in this.selectedParams) {
					const paramValue = this.selectedParams[paramName];
					if (paramValue) {
						specs.push(paramValue);
					}
				}
				return specs.join('、');
			},
			
			// 加入购物车
			async addToCart() {
				
				
				try {
					// 获取用户ID
					const userId =this.getUserId() // 需要实现获取用户ID的方法
					if (!userId) {
						uni.showToast({
							title: '请先登录',
							icon: 'none'
						});
						return;
					}
					
					// 构造goodsParam参数
					const goodsParam = [];
					for (const paramName in this.selectedParams) {
						const paramValue = this.selectedParams[paramName];
						if (paramValue) {
							goodsParam.push({
								paramName: paramName,
								goodsContent: paramValue
							});
						}
					}
					
					// 调用接口
					const params = {
						commoditySpecId: this.selectedSpec.id,
						quantity: this.quantity.toString(),
						goodsParamJson: JSON.stringify(goodsParam),
						userId: userId
					};
					console.log('params:', params);
					
					// 使用cart.js中已有的方法
					const { insertUpdateShoppingCart } = require('../../api/cart.js');
					const res = await insertUpdateShoppingCart(params);
					
					if (res && res.head && res.head.respCode === '0000000') {
						// 显示成功提示
						uni.showToast({
							title: '已加入购物车',
							icon: 'success'
						});
						
						// 关闭规格弹窗
						this.toggleSpec();
						this.buyNowMode = false; // 重置立即购买模式
					} else {
						uni.showToast({
							title: res.head.respContent || '加入购物车失败',
							icon: 'none'
						});
					}
				} catch (error) {
					console.error('加入购物车接口调用失败:', error);
					uni.showToast({
						title: '网络异常，请重试',
						icon: 'none'
					});
				}
			},
			//分享
			share(){
				this.$refs.share.toggleMask();	
			},
			//收藏
			toFavorite(){
				this.favorite = !this.favorite;
			},
			buy(){
				// 现在buy方法也弹出规格选择弹窗
				this.toggleSpec();
			},
			stopPrevent(){},
			// 跳转到商品详情页
			goToProductDetail(productId) {
				uni.navigateTo({
					url: `/pages/product/product?id=${productId}`
				})
			},

			// 获取团购价格
			getGroupBuyingPrice() {
				if (this.productInfo.isGroupBuying === 1) {
					// 如果有团购订单列表，从中获取团购价格
					if (this.productInfo.gbOrderList && this.productInfo.gbOrderList.length > 0) {
						return this.productInfo.gbOrderList[0].specPriceSales;
					}
					// 如果选中了规格且有团购价格
					if (this.selectedSpec && this.selectedSpec.specPriceSales) {
						return this.selectedSpec.specPriceSales;
					}
				}
				// 如果没有团购价，返回普通价格
				return this.productInfo.promotionPrice ?
					this.productInfo.promotionPrice.replace('¥', '').replace(' /份', '') :
					(this.productInfo.price ? this.productInfo.price.replace('¥', '').replace(' /份', '') : '0');
			},

			// 格式化倒计时
			formatCountdown() {
				if (!this.productInfo.groupBuying || !this.productInfo.groupBuying.endTime) {
					return '00:00:00';
				}

				const now = new Date();
				const endTime = new Date(this.productInfo.groupBuying.endTime);
				const diff = endTime - now;

				if (diff <= 0) {
					return '已结束';
				}

				const days = Math.floor(diff / (1000 * 60 * 60 * 24));
				const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
				const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
				const seconds = Math.floor((diff % (1000 * 60)) / 1000);

				if (days > 0) {
					return `${days}天 ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
				} else {
					return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
				}
			},

			// 格式化倒计时（带样式）
			formatCountdownWithStyle() {
				if (!this.productInfo.groupBuying || !this.productInfo.groupBuying.endTime) {
					return '<span class="time-box">00</span>:<span class="time-box">00</span>:<span class="time-box">00</span>';
				}

				const now = new Date();
				const endTime = new Date(this.productInfo.groupBuying.endTime);
				const diff = endTime - now;

				if (diff <= 0) {
					return '已结束';
				}

				const days = Math.floor(diff / (1000 * 60 * 60 * 24));
				const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
				const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
				const seconds = Math.floor((diff % (1000 * 60)) / 1000);

				if (days > 0) {
					return `<span class="time-box">${days}</span>天 <span class="time-box">${hours.toString().padStart(2, '0')}</span>:<span class="time-box">${minutes.toString().padStart(2, '0')}</span>:<span class="time-box">${seconds.toString().padStart(2, '0')}</span>`;
				} else {
					return `<span class="time-box">${hours.toString().padStart(2, '0')}</span>:<span class="time-box">${minutes.toString().padStart(2, '0')}</span>:<span class="time-box">${seconds.toString().padStart(2, '0')}</span>`;
				}
			},

			// 启动倒计时
			startCountdown() {
				// 清除已存在的定时器
				if (this.countdownTimer) {
					clearInterval(this.countdownTimer);
				}

				// 每秒更新一次倒计时
				this.countdownTimer = setInterval(() => {
					this.$forceUpdate(); // 强制更新视图以显示最新倒计时
				}, 1000);
			},

			// 获取有效的头像URL
			getValidAvatarUrl(url) {
				const defaults = [
					'/static/icons/about.png',
					'/static/icons/address.png',
					'/static/icons/8.png'
				];
				if (!url) return defaults[Math.floor(Math.random() * defaults.length)];

				let u = String(url || '');
				if (u.startsWith('//')) u = 'https:' + u;
				if (u.startsWith('/static/') || u.startsWith('./') || u.startsWith('../')) return u;
				if (u.startsWith('http')) {
					u = u.replace('@128w_128h_1c_1s.webp', '');
					return u;
				}
				return defaults[0];
			},

			// 立即购买结算
			async goToDirectCheckout() {
				try {
					// 准备商品数据
					const purchaseItem = {
						id: this.productInfo.id,
						productId: this.productInfo.id,
						title: this.productInfo.commodityName,
						price: this.selectedSpec.specPrice || (this.productInfo.promotionPrice ? this.productInfo.promotionPrice.replace('¥', '') : (this.productInfo.price ? this.productInfo.price.replace('原价:¥', '') : '0')),
						originalPrice: this.productInfo.price ? this.productInfo.price.replace('¥', '').replace(' /份', '') : '0',
						image: this.productInfo.commodityMainImage,
						color: this.selectedSpec.specName || '',
						size: '',
						specId: this.selectedSpec.id || null,
						specName: this.selectedSpec.specName || '',
						quantity: this.quantity,
						selected: true,
						isGroupBuying: 0
					};

					console.log('立即购买商品数据:', purchaseItem);

					// 构造预下单参数
					const userId = uni.getStorageSync('userId') || '488004418403438592';

					// 构造商品参数JSON
					let goodsParamJson = '';
					if (this.selectedParams && Object.keys(this.selectedParams).length > 0) {
						const goodsParams = [];
						for (const paramName in this.selectedParams) {
							const paramValue = this.selectedParams[paramName];
							if (paramValue) {
								goodsParams.push({
									paramName: paramName,
									goodsContent: paramValue
								});
							}
						}
						goodsParamJson = JSON.stringify(goodsParams);
					}

					const requestData = {
						specId: this.selectedSpec.id,
						quantity: this.quantity.toString(),
						goodsParamJson: goodsParamJson,
						userId: userId
					};

					console.log('立即购买预下单参数:', requestData);

					// 调用预下单接口
					uni.showLoading({ title: '正在处理...' });
					const { preOrderBySingle } = await import('../../api/cart.js');
					const result = await preOrderBySingle(requestData);
					uni.hideLoading();

					console.log('立即购买预订单响应:', result);

					if (result && result.head && result.head.respCode === '0000000') {
						// 预下单成功，关闭规格弹窗
						this.toggleSpec();
						this.buyNowMode = false; // 重置立即购买模式

						// 跳转到订单创建页面
						const orderData = result.body.data;
						const cartItemsData = encodeURIComponent(JSON.stringify([purchaseItem]));
						const shopInfoData = encodeURIComponent(JSON.stringify({
							shopId: this.productInfo.sellerId || '',
							shopName: this.productInfo.companyName || ''
						}));

						uni.navigateTo({
							url: `/pages/order/createOrder?tipAmount=${orderData.tipAmount}&tipDiscount=${orderData.tipDiscount}&proOrderId=${orderData.proOrderId}&totalMoney=${orderData.totalMoney}&isUp=${orderData.isUp}&desc=${encodeURIComponent(orderData.desc || '')}&cartItems=${cartItemsData}&shopInfo=${shopInfoData}`
						});
					} else {
						// 预下单失败
						const errorMsg = (result && result.head && result.head.respContent) || '预下单失败';
						uni.showToast({
							title: errorMsg,
							icon: 'none'
						});
					}

				} catch (error) {
					uni.hideLoading();
					console.error('立即购买失败:', error);
					uni.showToast({
						title: '网络异常，请重试',
						icon: 'none'
					});
				}
			},

			// 团购结算
			async goToGroupCheckout() {
				try {
					// 准备团购商品数据
					const groupBuyingItem = {
						id: this.productInfo.id,
						productId: this.productInfo.id,
						title: this.productInfo.commodityName,
						price: this.getGroupBuyingPrice(),
						originalPrice: this.productInfo.price ? this.productInfo.price.replace('¥', '').replace(' /份', '') : '0',
						image: this.productInfo.commodityMainImage,
						color: this.selectedSpec.specName || '',
						size: '',
						specId: this.selectedSpec.id || null,
						specName: this.selectedSpec.specName || '',
						quantity: 1, // 团购固定数量为1
						selected: true,
						// 团购相关信息
						isGroupBuying: 1,
						groupBuying: this.productInfo.groupBuying,
						gbOrderList: this.productInfo.gbOrderList
					};

					console.log('团购商品数据:', groupBuyingItem);

					// 构造团购预下单参数
					const userId = uni.getStorageSync('userId') || '488004418403438592';

					// 构造商品参数JSON（如果有规格选择的话）
					let goodsParamJson = '';
					if (this.selectedParams && Object.keys(this.selectedParams).length > 0) {
						const goodsParams = [];
						for (const paramName in this.selectedParams) {
							const paramValue = this.selectedParams[paramName];
							if (paramValue) {
								goodsParams.push({
									paramName: paramName,
									goodsContent: paramValue
								});
							}
						}
						goodsParamJson = JSON.stringify(goodsParams);
					}

					const requestData = {
						specId: this.selectedSpec.id,
						quantity: '1',
						goodsParamJson: goodsParamJson,
						userId: userId
					};

					console.log('团购预下单参数:', requestData);

					// 调用团购预下单接口
					uni.showLoading({ title: '正在处理...' });
					const { preOrderBySingle } = await import('../../api/cart.js');
					const result = await preOrderBySingle(requestData);
					uni.hideLoading();

					console.log('团购预订单响应:', result);

					if (result && result.head && result.head.respCode === '0000000') {
						// 预下单成功，关闭规格弹窗
						this.toggleSpec();

						// 按shop.vue的方式跳转到订单创建页面
						const orderData = result.body.data;
						const cartItemsData = encodeURIComponent(JSON.stringify([groupBuyingItem]));
						const shopInfoData = encodeURIComponent(JSON.stringify({
							shopId: this.productInfo.sellerId || '',
							shopName: this.productInfo.companyName || ''
						}));

						uni.navigateTo({
							url: `/pages/order/createOrder?tipAmount=${orderData.tipAmount}&tipDiscount=${orderData.tipDiscount}&proOrderId=${orderData.proOrderId}&totalMoney=${orderData.totalMoney}&isUp=${orderData.isUp}&desc=${encodeURIComponent(orderData.desc || '')}&cartItems=${cartItemsData}&shopInfo=${shopInfoData}&isGroupBuying=1`
						});
					} else {
						// 预下单失败
						const errorMsg = (result && result.head && result.head.respContent) || '预下单失败';
						uni.showToast({
							title: errorMsg,
							icon: 'none'
						});
					}

				} catch (error) {
					uni.hideLoading();
					console.error('团购结算失败:', error);
					uni.showToast({
						title: '网络异常，请重试',
						icon: 'none'
					});
				}
			},

			// 加载测试团购数据
			async loadTestGroupBuyingData() {
				try {
					const testData = await this.$api.json('res');
					if (testData && testData.data) {
						this.productInfo = testData.data;

						// 处理图片列表
						this.imgList = this.productInfo.fileList.map(item => {
							return { src: item.url };
						});

						// 处理规格列表
						if (this.productInfo.specList) {
							this.specChildList = this.productInfo.specList.map((item, index) => {
								return {
									id: item.id || index,
									pid: 1,
									name: item.specName,
									specName: item.specName,
									specPrice: item.specPrice,
									specPriceSales: '5', // 团购价格
									specInventory: item.specInventory,
									selected: false
								};
							});
						}

						// 处理描述信息
						let descHtml = '';
						if (this.productInfo.commodityCarouselImage) {
							const imageUrls = this.productInfo.commodityCarouselImage.split(',');
							imageUrls.forEach(url => {
								if (url.trim()) {
									descHtml += `
										<div style="width:100%">
											<img style="width:100%;display:block;" src="${url.trim()}" />
										</div>
									`;
								}
							});
						}
						this.desc = descHtml;

						// 处理类似商品列表
						if (this.productInfo.commodityList) {
							this.similarProducts = this.productInfo.commodityList;
						}
					}
				} catch (error) {
					console.error('加载测试团购数据失败:', error);
				}
			},

			// 格式化团购截止日期
			formatGroupDeadline(endTime) {
				if (!endTime) {
					return '09/06  11：27：00';
				}

				try {
					const date = new Date(endTime);
					const month = String(date.getMonth() + 1).padStart(2, '0');
					const day = String(date.getDate()).padStart(2, '0');
					const hours = String(date.getHours()).padStart(2, '0');
					const minutes = String(date.getMinutes()).padStart(2, '0');
					const seconds = String(date.getSeconds()).padStart(2, '0');
					return `${month}/${day}  ${hours}：${minutes}：${seconds}`;
				} catch (error) {
					console.error('格式化团购截止日期失败:', error);
					return '09/06  11：27：00';
				}
			},

			// 获取团购价格（类似商品中使用）
			getGroupBuyingPrice(item) {
				if (!item) return '0';

				// 如果有团购订单列表，从中获取团购价格
				if (item.gbOrderList && item.gbOrderList.length > 0 && item.gbOrderList[0].specPriceSales) {
					return item.gbOrderList[0].specPriceSales;
				}

				// 如果有团购信息中的价格
				if (item.groupBuying && item.groupBuying.price) {
					return item.groupBuying.price;
				}

				// 如果有促销价格
				if (item.promotionPrice) {
					return item.promotionPrice.replace('¥', '').replace(' /份', '');
				}

				// 返回普通价格
				if (item.price) {
					return item.price.replace('¥', '').replace(' /份', '');
				}

				return '0';
			},

			// 处理类似商品中的团购按钮点击
			async handleSimilarGroupBuying(item) {
				// 阻止事件冒泡已在模板中通过 @click.stop 处理
				console.log('类似商品团购按钮点击:', item);

				// 将当前商品信息临时替换为选中的类似商品
				const originalProductInfo = this.productInfo;

				try {
					// 加载该商品的详细信息
					uni.showLoading({ title: '加载中...' });
					await this.loadProductDetails(item.id);
					uni.hideLoading();

					// 设置为立即购买模式（团购模式）
					this.buyNowMode = true;

					// 显示规格弹窗
					this.toggleSpec();
				} catch (error) {
					uni.hideLoading();
					console.error('加载商品详情失败:', error);
					uni.showToast({
						title: '加载失败，请重试',
						icon: 'none'
					});
					// 恢复原商品信息
					this.productInfo = originalProductInfo;
				}
			}
		},

	}
</script>

<style lang='scss'>
	page{
		background: $page-color-base;
		padding-bottom: 160upx;
	}
	.icon-you{
		font-size: $font-base + 2upx;
		color: #888;
	}
	.carousel {
		height: 722upx;
		position:relative;
		swiper{
			height: 100%;
		}
		.image-wrapper{
			width: 100%;
			height: 100%;
		}
		.swiper-item {
			display: flex;
			justify-content: center;
			align-content: center;
			height: 750upx;
			overflow: hidden;
			image {
				width: 100%;
				height: 100%;
			}
		}

		/* 自定义swiper指示器样式 */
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

		/* H5平台兼容 */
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
	
	/* 标题简介 */
	.introduce-section{
		background: #fff;
		padding: 20rpx 20rpx 30rpx;
		
		.title-row {
			display: flex;
			align-items: center;
			margin-top: 8rpx;
			margin-bottom: 18rpx;

			.pickup-badge {
				background: rgba(85, 125, 238, 0.1);
				color: #557DEE;
				font-size: 24rpx;
				padding: 8rpx 20rpx;
				border-radius: 8rpx;
				border: 1px solid rgba(85, 125, 238, 0.3);
				margin-right: 16rpx;
				flex-shrink: 0;
			}

			.title {
				font-size: 32rpx;
				color: #333333;
				line-height: 44rpx;
				font-family: 'PingFang SC';
				font-weight: 400;
				flex: 1;
			}
		}

		.title{
			font-size: 32rpx;
			color: #333333;
			height: 44rpx;
			line-height: 44rpx;
			font-family: 'PingFang SC';
			font-weight: 400;
			margin-top: 8rpx;
			margin-bottom: 18rpx;
		}
		.price-box{
			display:flex;
			align-items:baseline;
			height: 48rpx;
			padding:  0;
			margin-bottom: 12rpx;
			margin-top: 24rpx;
		}
		.price-tip{
			font-size: 30rpx;
			color: #FA4D0E;
			font-family: 'PingFang SC';
			font-weight: 400;
		}
		.price{
			font-size: 48rpx;
			color: #FA4D0E;
			font-family: 'PingFang SC';
			font-weight: 400;
		}
		.price-unit{
			font-size: 24rpx;
			color: #FA4D0E;
			font-family: 'PingFang SC';
			font-weight: 400;
			margin-left: 12rpx;
			align-self: flex-end;
			margin-bottom: 6rpx;
		}
		.m-price{
			margin:0 28rpx;
			color: #999999;
			text-decoration: line-through;
			font-size: 24rpx;
			align-self: flex-end;
			margin-bottom: 6rpx;
		}
		.coupon-tip{
			align-items: center;
			padding: 4rpx 10rpx;
			background: #FA4D0E;
			font-size: 24rpx;
			color: #fff;
			border-radius: 6rpx;
			line-height: 1;
			transform: translateY(-4rpx); 
		}
		.bot-row{
			display:flex;
			align-items:center;
			height: 34rpx;
			font-size: 24rpx;
			color: #999999;
			font-family: 'PingFang SC';
			font-weight: 400;
			position: relative;
			margin-top: 32rpx;
			
			.brand-model-item {
				display: flex;
				
				.label {
					color: #666666;
				}
				
				.value {
					color: #333333;
				}
			}
			
			.type-model {
				margin-left: 192rpx;
			}
			
			
		}

		/* 团购商品样式 */
		.group-buying-section {
			background: #FA4D0E;
			border-radius: 0;
			padding: 24rpx 20rpx;
			margin: -20rpx -20rpx 20rpx -20rpx;
			position: relative;

			.group-price-section {
				display: flex;
				align-items: baseline;
				margin-bottom: 16rpx;

				.group-price-badge {
					background: #fff;
					color: #FA4D0E;
					font-size: 24rpx;
					padding: 8rpx 20rpx;
					border-radius: 8rpx;
					margin-right: 16rpx;
					font-weight: 400;
				}

				.group-price {
					display: flex;
					align-items: baseline;
					margin-right: 16rpx;

					.price-tip {
						font-size: 30rpx;
						color: #fff;
						font-weight: 400;
					}

					.price {
						font-size: 48rpx;
						color: #fff;
						font-weight: 400;
						margin: 0 8rpx;
					}

					.price-unit {
						font-size: 28rpx;
						color: #fff;
						font-weight: 400;
					}
				}

				.original-price {
					font-size: 24rpx;
					color: #fff;
					text-decoration: line-through;
					opacity: 0.8;
				}
			}

			.group-info {
				display: flex;
				justify-content: space-between;
				align-items: center;

				.group-status {
					display: flex;
					align-items: center;

					.group-status-text {
						display: flex;
						align-items: center;
						margin-right: 16rpx;

						.highlight-text {
							font-size: 28rpx;
							color: #fff;
							font-weight: 400;
						}

						.normal-text {
							font-size: 24rpx;
							color: #fff;
							opacity: 0.9;
						}
					}

					.group-user-avatars {
						display: flex;
						align-items: center;

						.user-avatar {
							width: 32rpx;
							height: 32rpx;
							border-radius: 50%;
							border: 1px solid #fff;
							margin-left: -8rpx;

							&:first-child {
								margin-left: 0;
							}
						}
					}
				}

			}

			.countdown-section {
				position: absolute;
				bottom: 24rpx;
				right: 20rpx;
				display: flex;
				align-items: center;

				.countdown-label {
					font-size: 24rpx;
					color: #fff;
					margin-right: 8rpx;
				}

				.countdown-time {
					font-size: 24rpx;
					color: #fff;
					font-weight: 500;
				}

				.countdown-time-container {
					display: flex;
					align-items: center;
					font-size: 24rpx;
					color: #fff;

					::v-deep .time-box {
						background: #FFF;
						color: #FA4D0E;
						
						padding: 2rpx 6rpx;
						border-radius: 4rpx;
						font-size: 24rpx;
						font-weight: 500;
						margin: 0 2rpx;
					}
				}
			}
		}
	}
	/* 分享 */
	.share-section{
		display:flex;
		align-items:center;
		color: $font-color-base;
		background: linear-gradient(left, #fdf5f6, #fbebf6);
		padding: 12upx 30upx;
		.share-icon{
			display:flex;
			align-items:center;
			width: 70upx;
			height: 30upx;
			line-height: 1;
			border: 1px solid $uni-color-primary;
			border-radius: 4upx;
			position:relative;
			overflow: hidden;
			font-size: 22upx;
			color: $uni-color-primary;
			&:after{
				content: '';
				width: 50upx;
				height: 50upx;
				border-radius: 50%;
				left: -20upx;
				top: -12upx;
				position:absolute;
				background: $uni-color-primary;
			}
		}
		.icon-xingxing{
			position:relative;
			z-index: 1;
			font-size: 24upx;
			margin-left: 2upx;
			margin-right: 10upx;
			color: #fff;
			line-height: 1;
		}
		.tit{
			font-size: $font-base;
			margin-left:10upx;
		}
		.icon-bangzhu1{
			padding: 10upx;
			font-size: 30upx;
			line-height: 1;
		}
		.share-btn{
			flex: 1;
			text-align:right;
			font-size: $font-sm;
			color: $uni-color-primary;
		}
		.icon-you{
			font-size: $font-sm;
			margin-left: 4upx;
			color: $uni-color-primary;
		}
	}
	
	.c-list{
		font-size: $font-sm + 2upx;
		color: $font-color-base;
		background: #fff;
		.c-row{
			display:flex;
			align-items:center;
			padding: 20upx 30upx;
			position:relative;
		}
		.tit{
			width: 140upx;
		}
		.con{
			flex: 1;
			color: $font-color-dark;
			.selected-text{
				margin-right: 10upx;
			}
		}
		.bz-list{
			height: 40upx;
			font-size: $font-sm+2upx;
			color: $font-color-dark;
			text{
				display: inline-block;
				margin-right: 30upx;
			}
		}
		.con-list{
			flex: 1;
			display:flex;
			flex-direction: column;
			color: $font-color-dark;
			line-height: 40upx;
		}
		.red{
			color: $uni-color-primary;
		}
	}
	
	/* 评价 */
	.eva-section{
		display: flex;
		flex-direction: column;
		padding: 20upx 30upx;
		background: #fff;
		margin-top: 16upx;
		.e-header{
			display: flex;
			align-items: center;
			height: 70upx;
			font-size: $font-sm + 2upx;
			color: $font-color-light;
			.tit{
				font-size: $font-base + 2upx;
				color: $font-color-dark;
				margin-right: 4upx;
			}
			.tip{
				flex: 1;
				text-align: right;
			}
			.icon-you{
				margin-left: 10upx;
			}
		}
	}
	.eva-box{
		display: flex;
		padding: 20upx 0;
		.portrait{
			flex-shrink: 0;
			width: 80upx;
			height: 80upx;
			border-radius: 100px;
		}
		.right{
			flex: 1;
			display: flex;
			flex-direction: column;
			font-size: $font-base;
			color: $font-color-base;
			padding-left: 26upx;
			.con{
				font-size: $font-base;
				color: $font-color-dark;
				padding: 20upx 0;
			}
			.bot{
				display: flex;
				justify-content: space-between;
				font-size: $font-sm;
				color:$font-color-light;
			}
		}
	}
	/*  详情 */
	.detail-desc{
		background: #fff;
		margin-top: 16upx;
		.d-header{
			display: flex;
			justify-content: center;
			align-items: center;
			height: 80upx;
			font-size: $font-base + 2upx;
			color: $font-color-dark;
			position: relative;
				
			text{
				padding: 0 20upx;
				font-weight: 400;

				background: #fff;
				position: relative;
				z-index: 1;
			}
		}
	}
	
	/* 类似商品 */
	.similar-products {
		background: #F5F5F5;
		margin-top: 16upx;
		padding: 30upx 0;

		.section-header {
			display: flex;
			justify-content: center;
			align-items: center;
			height: 80upx;
			font-size: $font-base + 2upx;
			color: $font-color-dark;
			position: relative;

			.section-title {
				padding: 0 20upx;
				position: relative;
				z-index: 1;
				font-size: 32rpx;
				color: #333333;
				font-family: 'PingFang SC';
				font-weight: 400;
			}
		}

		.products-grid {
			display: flex;
			flex-wrap: wrap;
			// 左右各有10rpx的padding，元素之间有20rpx的间隔
			padding: 0 10rpx;

			.product-item {
				// 计算每个商品项的宽度：(100% - 20rpx) / 2 = 50% - 10rpx
				width: calc(50% - 20rpx);
				margin: 10rpx;
				background: #fff;

				.product-image {
					width: 100%;
					height: 344rpx;
					border-radius: 8rpx;
				}

				.product-info {
					padding: 12rpx 30rpx 20rpx;

					.product-name {
						font-size: 28rpx;
						color: #333333;
						font-family: 'PingFang SC';
						font-weight: 400;
						display: block;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}
				}

				// 团购商品卡片样式
				&.group-buying-item {
					.group-buying-card {
						width: 100%;
						background: #ffffff;
						border-radius: 8rpx;
						overflow: hidden;

						.group-product-image {
							width: 100%;
							height: 280rpx;
							position: relative;

							.group-img {
								width: 100%;
								height: 100%;
								border-radius: 8rpx 8rpx 0 0;
							}
						}

						.group-product-info {
							padding: 16rpx;

							.group-product-name {
								font-size: 28rpx;
								color: #333333;
								font-weight: 400;
								line-height: 40rpx;
								display: -webkit-box;
								-webkit-box-orient: vertical;
								-webkit-line-clamp: 2;
								overflow: hidden;
								margin-bottom: 12rpx;
							}

							.group-buying-status {
								display: flex;
								align-items: center;
								margin-bottom: 8rpx;

								.group-status-text {
									display: flex;
									align-items: center;
									margin-right: 12rpx;

									.highlight-text {
										font-size: 24rpx;
										color: #FA4D0E;
										font-weight: 400;
									}

									.normal-text {
										font-size: 20rpx;
										color: #333333;
									}
								}

								.group-user-avatars {
									display: flex;
									align-items: center;

									.user-avatar {
										width: 28rpx;
										height: 28rpx;
										border-radius: 50%;
										border: 1px solid #fff;
										margin-left: -8rpx;

										&:first-child {
											margin-left: 0;
										}
									}
								}
							}

							.group-deadline {
								font-size: 24rpx;
								color: #666666;
								margin-bottom: 12rpx;
								display: block;
							}

							.group-buying-action {
								background: #FFEEE7;

								display: flex;
								align-items: center;
								justify-content: space-between;

								.group-price-value {
									margin-left: 10px;
									font-size: 32rpx;
									color: #FA4D0E;
									font-weight: 500;
								}

								.group-action-btn {
									width: 100rpx;
									border-radius: 8rpx;
									display: flex;
									align-items: center;
									justify-content: center;

									.group-btn-img {
										width: 142rpx;
										height: 64rpx;
									}
								}
							}
						}
					}
				}
			}
		}
	}
	
	/* 规格选择弹窗 */
	.attr-content{
		padding: 10upx 0;
		.a-t{
			display: flex;
			image{
				width: 170upx;
				height: 170upx;
				flex-shrink: 0;
				margin-top: -40upx;
				border-radius: 8upx;;
			}
			.right{
				display: flex;
				flex-direction: column;
				padding-left: 24upx;
				font-size: $font-sm + 2upx;
				color: $font-color-base;
				line-height: 42upx;
				.price{
					font-size: $font-lg;
					color: $uni-color-primary;
					margin-bottom: 10upx;
				}
				.price-unit{
					font-size: 24rpx;
					color: #FA4D0E;
					font-family: 'PingFang SC';
					font-weight: 400;
					margin-left: 12rpx;
					align-self: flex-end;
					margin-bottom: 6rpx;
				}
				.selected-text{
					margin-right: 10upx;
				}
			}
		}
		.attr-list{
			display: flex;
			flex-direction: column;
			font-size: $font-base + 2upx;
			color: $font-color-base;
			padding-top: 30upx;
			padding-left: 10upx;
		}
		.item-list{
			padding: 20upx 0 0;
			display: flex;
			flex-wrap: wrap;
			text{
				display: flex;
				align-items: center;
				justify-content: center;
				background: #eee;
				margin-right: 20upx;
				margin-bottom: 20upx;
				border-radius: 100upx;
				min-width: 60upx;
				height: 60upx;
				padding: 0 20upx;
				font-size: $font-base;
				color: $font-color-dark;
			}
			.selected{
				background: #fbebee;
				color: $uni-color-primary;
			}
		}
	}
	
	/*  弹出层 */
	.popup {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 99;
		
		&.show {
			display: block;
			.mask{
				animation: showPopup 0.2s linear both;
			}
			.layer {
				animation: showLayer 0.2s linear both;
			}
		}
		&.hide {
			.mask{
				animation: hidePopup 0.2s linear both;
			}
			.layer {
				animation: hideLayer 0.2s linear both;
			}
		}
		&.none {
			display: none;
		}
		.mask{
			position: fixed;
			top: 0;
			width: 100%;
			height: 100%;
			z-index: 1;
			background-color: rgba(0, 0, 0, 0.4);
		}
		.layer {
			position: fixed;
			z-index: 99;
			bottom: 0;
			width: 100%;
			min-height: 40vh;
			border-radius: 10upx 10upx 0 0;
			background-color: #fff;
			
			// 商品信息区域（参考Figma设计）
			.a-t {
				display: flex;
				padding: 20rpx;
				position: relative;
				
				image {
					width: 96rpx;
					height: 96rpx;
					flex-shrink: 0;
					border-radius: 16rpx;
					margin-top: 0;
					margin-left: 0;
				}
				
				.right {
					flex: 1;
					display: flex;
					flex-direction: column;
					justify-content: center;
					
					.title {
						font-size: 32rpx;
						color: #333;
						margin-bottom: 10rpx;
						font-weight: 400;
						line-height: 44rpx;
						display: -webkit-box;
						-webkit-box-orient: vertical;
						-webkit-line-clamp: 2;
						overflow: hidden;
					}
					
					.price {
						font-size: 36rpx;
						color: #FA4D0E;
						font-weight: 500;
						margin-bottom: 10rpx;
						
						&::before {
							content: "￥";
							font-size: 28rpx;
						}
					}
					
					.price-unit {
						font-size: 24rpx;
						color: #FA4D0E;
						margin-left: 4rpx;
					}
					
					.stock {
						font-size: 24rpx;
						color: #666;
						margin-bottom: 10rpx;
					}
					
					.selected {
						font-size: 24rpx;
						color: #333;
						
						.selected-text {
							color: #FA4D0E;
						}
					}
				}
			}
			
			// 分隔线
			.divider {
				height: 1rpx;
				background: #EFEFEF;
				margin: 0 20rpx;
			}
			
			// 已选规格展示区域（参考Figma设计）
			.selected-specs {
				background: #F4F4F4;
				border-radius: 8rpx;
				padding: 20rpx;
				font-size: 28rpx;
				color: #333;
			}
			
			// 规格选项区域
			.attr-list {
				padding: 20rpx;
				
				& > text {
					font-size: 28rpx;
					color: #666;
					margin-bottom: 20rpx;
					display: block;
				}
				
				.item-list {
					display: flex;
					flex-wrap: wrap;
					
					.tit {
						padding: 10rpx 20rpx;
						border-radius: 8rpx;
						font-size: 28rpx;
						color: #333;
						margin-right: 20rpx;
						margin-bottom: 20rpx;
						outline: 1rpx solid #C4C4C4;
						outline-offset: -1rpx;
						
						&.selected {
							outline: 1rpx solid #FA4D0E;
							color: #FA4D0E;
							background: transparent;
						}
					}
				}
			}
			
			// 数量选择区域
			.quantity-section {
				display: flex;
				align-items: center;
				justify-content: space-between;

				.quantity-label {
					font-size: 28rpx;
					color: #666;
				}

				.quantity-control {
					display: flex;
					align-items: center;

					.quantity-btn {
						width: 40rpx;
						height: 40rpx;
					}

					.quantity-num {
						width: 80rpx;
						text-align: center;
						font-size: 32rpx;
						color: #333;
					}
				}

				.fixed-quantity {
					display: flex;
					align-items: center;

					.quantity-num {
						width: 80rpx;
						text-align: center;
						font-size: 32rpx;
						color: #333;
						background: #F5F5F5;
						border-radius: 8rpx;
						padding: 8rpx 0;
					}
				}
			}
			
			// 总价和确定按钮区域
			.total-price-row {
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding:  22rpx 22rpx;
				
				.total-price {
					.price-text {
						font-size: 28rpx;
						color: #333;
						font-family: 'PingFang SC';
						font-weight: 400;
						
						.price-value {
							font-size: 36rpx;
							color: #FA4D0E;
							font-family: 'PingFang SC';
							font-weight: 400;
						}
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
					position: relative;
					z-index: 10000;
					margin-right: 0;
					
					&::after {
						border: none;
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
		}
		@keyframes showPopup {
			0% {
				opacity: 0;
			}
			100% {
				opacity: 1;
			}
		}
		@keyframes hidePopup {
			0% {
				opacity: 1;
			}
			100% {
				opacity: 0;
			}
		}
		@keyframes showLayer {
			0% {
				transform: translateY(120%);
			}
			100% {
				transform: translateY(0%);
			}
		}
		@keyframes hideLayer {
			0% {
				transform: translateY(0);
			}
			100% {
				transform: translateY(120%);
			}
		}
	}
	
	/* 底部操作菜单 */
	.page-bottom{
		position:fixed;
		left: 20rpx;
		right: 20rpx;
		bottom: 20rpx;
		z-index: 95;
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: auto;
		height: 92rpx;
		background: #ffffff;
		border-radius: 16rpx;
		box-shadow: 0 0 20rpx 0 rgba(0,0,0,.1);
		
		.p-b-btn{
			display:flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			font-size: 28rpx;
			color: $font-color-base;
			width: 80rpx;
			height: 80rpx;
			margin-left: 20rpx;
			
			.shop-icon {
				width: 40rpx;
				height: 40rpx;
			}
			
			.yticon{
				font-size: 40rpx;
				line-height: 48rpx;
				color: $font-color-light;
			}
			&.active, &.active .yticon{
				color: $uni-color-primary;
			}
			.icon-fenxiang2{
				font-size: 42rpx;
				transform: translateY(-2rpx);
			}
			.icon-shoucang{
				font-size: 46rpx;
			}
			
			text {
				font-size: 28rpx;
				color: #666666;
			}
		}
		
		.action-btn-group{
			display: flex;
			height: 80rpx;
			border-radius: 16rpx;
			overflow: hidden;
			margin-right: 20rpx;

			.action-btn{
				display:flex;
				align-items: center;
				justify-content: center;
				height: 100%;
				width: 256rpx;
				font-size: 28rpx;
				padding: 0 40rpx;
				border-radius: 0;
				background: #ffffff;
				border: none;
				font-family: 'PingFang SC';
				font-weight: 400;

				&.buy-now-btn {
					background: #FA4D0E;
					color: #ffffff;
					border-radius: 16rpx;
					margin-left: 20rpx;

					// 当只有一个按钮时（团购模式），占据更多宽度
					&:only-child {
						width: 560rpx;
						margin-left: 0;
					}
				}

				&.add-cart-btn {
					background: #ffffff;
					color: #333333;
					outline: 2rpx solid #C4C4C4;
					outline-offset: -2rpx;
					border-radius: 16rpx;
				}
			}
		}
	}
	
</style>