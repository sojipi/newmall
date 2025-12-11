<template>
	<view class="page-container">
		<!-- 地址 -->
		<navigator url="/pages/address/address?source=1" class="address-section">
			<view class="address-content">
				<view class="address-icon">
					<image class="address-icon-image" src="/static/icons/loc.png"></image>
				</view>
				<view class="address-info">
					<view class="user-info">
						<text class="name">{{addressData.name}}</text>
						<text class="mobile">{{addressData.mobile}}</text>
					</view>
					<text class="address-text">{{addressData.address}} {{addressData.area}}</text>
				</view>
				<text class="yticon icon-you arrow-right"></text>
			</view>
			<view class="address-decoration">
				<image src="/static/icons/line.png" class="decoration-line"></image>
			</view>
		</navigator>

		<view class="goods-section">
			<view class="shop-header">
				<view class="shop-info">
					<text class="shop-name">{{ shopInfo.shopName || (sendInfo && sendInfo.storeDetails && sendInfo.storeDetails[0] && sendInfo.storeDetails[0].sellerStoreName) || 'Nike店铺' }}</text>
					<text class="yticon icon-you"></text>
				</view>
				<text class="shop-distance">{{ (distanceInfo && distanceInfo.distance) || '2.3公里' }}</text>
			</view>
			
			<!-- 商品列表 -->
			<view class="goods-list">
				<!-- 动态显示从购物车传递过来的商品 -->
				<view class="goods-item" v-for="(item, index) in cartItems" :key="index">
					<view class="goods-image">
						<image :src="item.image || '/static/temp/default-product.jpg'"></image>
					</view>
					<view class="goods-info">
						<view class="goods-title-row">
							<view class="group-tag" v-if="item.tag">{{ item.tag.charAt(0) }}</view>
							<text class="goods-title">{{ item.title || '商品名称' }}</text>
						</view>
						<text class="goods-spec">商品规格：{{ item.color || '默认' }} {{ item.size || '' }}</text>
						<view class="price-row">
							<view class="price-info">
								<text class="price-symbol">￥</text>
								<text class="price-value">{{ item.price || '0.00' }}</text>
							</view>
							<view class="quantity-control">
								<image src="/static/icons/minus-circle-filled.svg" class="quantity-btn" @click="decreaseQuantity(index)"></image>
								<text class="quantity-num">{{ item.quantity || 1 }}</text>
								<image src="/static/icons/add-circle.svg" class="quantity-btn" @click="increaseQuantity(index)"></image>
							</view>
						</view>
					</view>
				</view>
				
				<!-- 如果没有商品，显示默认商品 -->
				<view v-if="cartItems.length === 0" class="goods-item">
					<view class="goods-image">
						<image src="https://ss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=756705744,3505936868&fm=11&gp=0.jpg"></image>
					</view>
					<view class="goods-info">
						<view class="goods-title-row">
							<view class="group-tag">团</view>
							<text class="goods-title">M2KTekno减震舒适厚底低帮复古运动鞋</text>
						</view>
						<text class="goods-spec">商品规格：A08010  41码</text>
						<view class="price-row">
							<view class="price-info">
								<text class="price-symbol">￥</text>
								<text class="price-value">120.8</text>
							</view>
							<view class="quantity-control">
								<image src="/static/icons/minus-circle-filled.svg" class="quantity-btn" @click="decreaseQuantity(0)"></image>
								<text class="quantity-num">1</text>
								<image src="/static/icons/add-circle.svg" class="quantity-btn" @click="increaseQuantity(0)"></image>
							</view>
						</view>
					</view>
				</view>

				<view class="notice-bar" v-if="storeDesc || true">
					<text class="notice-text">{{ storeDesc || '收货后不能退换（非质量问题）' }}</text>
				</view>
			</view>
		</view>

		<!-- 订单信息 -->
		<view class="order-info-section">
			<view class="discount-notice" v-if="showDiscountNotice">
				<text class="discount-text">{{ discountText }}</text>
			</view>

			<view class="order-detail">
				<view class="detail-row">
					<text class="detail-label">订单总金额</text>
					<text class="detail-value">￥{{ totalMoney || '1549' }}</text>
				</view>
				
				<view class="detail-row" @click="showRemarkModal">
					<text class="detail-label">订单备注</text>
					<view class="remark-row">
						<text class="remark-placeholder" :class="{ 'has-content': remark }">{{ remark || '选填' }}</text>
						<text class="yticon icon-you"></text>
					</view>
				</view>
				
				<view class="detail-row">
					<text class="detail-label">交货方式</text>
					<view class="delivery-options">
						<view class="delivery-option" @click="selectDeliveryType('pickup')">
							<view class="radio-circle" :class="{ active: deliveryType === 'pickup' }"></view>
							<text class="delivery-text">自提/堂食</text>
						</view>
						<view class="delivery-option active" @click="selectDeliveryType('delivery')">
							<view class="radio-circle" :class="{ active: deliveryType === 'delivery' }"></view>
							<text class="delivery-text">送货</text>
						</view>
					</view>
				</view>
				
				<view class="detail-row">
					<text class="detail-label">运费</text>
					<text class="detail-value">{{ (distanceInfo && distanceInfo.hasDelivery === 0) ? '免运费' : '￥5' }}</text>
			</view>
		</view>
		
		
		</view>
			<!-- 雨雪天气提示 -->
			<view class="weather-notice">
				<text class="weather-notice-text">在雨雪天气，因配送时间无法保障，体验很差，强烈建议在雨雪天气时不要下单配送。自提除外。</text>
			</view>
		<!-- 底部 -->
		<view class="footer">
			<view class="total-info">
				<view class="total-price">
					<text class="total-label">合计</text>
					<text class="price-symbol">￥</text>
					<text class="price-amount">{{ totalMoney || '120.8' }}</text>
				</view>
				<view class="total-detail">
					<text class="item-count">共{{ getTotalQuantity() }}件</text>
					<text class="original-price">原价￥{{ getOriginalPrice() }}</text>
				</view>
			</view>
			<view class="submit-btn" @click="submit">
				<text class="submit-text">提交订单</text>
			</view>
		</view>
		
		<!-- 订单备注弹窗 -->
		<view class="remark-modal" v-if="showRemarkPopup" @click="hideRemarkModal">
			<view class="remark-modal-content" @click.stop>
				<view class="remark-modal-header">
					<text class="remark-modal-title">订单备注</text>
					<text class="remark-modal-close" @click="hideRemarkModal">×</text>
				</view>
				<view class="remark-modal-body">
					<textarea 
						v-model="tempRemark" 
						placeholder="请输入订单备注信息（选填）" 
						class="remark-textarea"
						maxlength="200"
						:show-confirm-bar="false"
					></textarea>
					<view class="remark-count">{{ tempRemark.length }}/200</view>
				</view>
				<view class="remark-modal-footer">
					<button class="remark-cancel-btn" @click="hideRemarkModal">取消</button>
					<button class="remark-confirm-btn" @click="confirmRemark">确定</button>
				</view>
			</view>
		</view>

		<!-- 优惠券面板 -->
		<view class="mask" :class="maskState===0 ? 'none' : maskState===1 ? 'show' : ''" @click="toggleMask">
			<view class="mask-content" @click.stop.prevent="stopPrevent">
				<!-- 优惠券页面，仿mt -->
				<view class="coupon-item" v-for="(item,index) in couponList" :key="index">
					<view class="con">
						<view class="left">
							<text class="title">{{item.title}}</text>
							<text class="time">有效期至2019-06-30</text>
						</view>
						<view class="right">
							<text class="price">{{item.price}}</text>
							<text>满30可用</text>
						</view>
						
						<view class="circle l"></view>
						<view class="circle r"></view>
					</view>
					<text class="tips">限新用户使用</text>
				</view>
			</view>
		</view>

	</view>
</template>

<script>
	import { getSendInfo, getDistance } from '../../api/cart.js'
	
	export default {
		data() {
			return {
				maskState: 0, //优惠券面板显示状态
				desc: '', //备注
				deliveryType: 'delivery', // 'pickup' 自提, 'delivery' 送货
				payType: 1, //1微信 2支付宝
				proOrderId: '', // 预订单ID
				totalMoney: '', // 订单总金额
				isUp: '', // 店铺状态
				storeDesc: '', // 店铺描述
				tipAmount: '', // 满减金额门槛
				tipDiscount: '', // 折扣比例
				remark: '', // 订单备注
				showRemarkPopup: false, // 显示备注弹窗
				tempRemark: '', // 临时备注内容
				sendInfo: null, // 配送信息
				distanceInfo: null, // 距离信息
				cartItems: [], // 从购物车传递过来的商品列表
				shopInfo: {}, // 店铺信息
				sendInfo: null, // 配送信息
				distanceInfo: null, // 距离信息
				cartItems: [], // 从购物车传递过来的商品列表
				shopInfo: {}, // 店铺信息
				couponList: [
					{
						title: '新用户专享优惠券',
						price: 5,
					},
					{
						title: '庆五一发一波优惠券',
						price: 10,
					},
					{
						title: '优惠券优惠券优惠券优惠券',
						price: 15,
					}
				],
				addressData: {
					name: '新增地址',
					mobile: '',
					addressName: '',
					address: '',
					area: '',
					default: false,
				},
				loginRedirected: false, // 添加这一行，用于标记是否已经跳转到登录页
			}
		},
		computed: {
			// 计算折扣显示文字
			discountText() {
				// 如果没有tipAmount和tipDiscount,不显示优惠信息
				if (!this.tipAmount || !this.tipDiscount) {
					return '';
				}

				const amount = parseFloat(this.tipAmount);
				const discount = parseFloat(this.tipDiscount);

				// 验证数据有效性
				if (isNaN(amount) || isNaN(discount) || amount <= 0 || discount <= 0) {
					return '';
				}

				// 计算折扣 (假设tipDiscount是折扣后的价格比例,如0.98表示98折)
				// 如果tipDiscount > 1,可能是折扣比例如98,需要转换为0.98
				let discountRate = discount;
				if (discount > 1) {
					discountRate = discount / 100;
				}

				// 计算折扣百分比显示
				const discountPercent = Math.round(discountRate * 100);

				return `订单金额达${amount}元有${discountPercent}折优惠`;
			},

			// 是否显示优惠提示
			showDiscountNotice() {
				return this.discountText !== '';
			}
		},
		async onLoad(option){
			console.log('创建订单页面参数:', option);

			// 获取预订单参数
			this.proOrderId = option.proOrderId || '';
			this.totalMoney = option.totalMoney || '';
			this.isUp = option.isUp || '';
			this.storeDesc = decodeURIComponent(option.desc || '');
			this.tipAmount = option.tipAmount || ''; // 满减金额门槛
			this.tipDiscount = option.tipDiscount || ''; // 折扣比例

			console.log('满减信息:', {
				tipAmount: this.tipAmount,
				tipDiscount: this.tipDiscount
			});

			// 获取购物车商品信息
			if (option.cartItems) {
				try {
					this.cartItems = JSON.parse(decodeURIComponent(option.cartItems));
					console.log('接收到的购物车商品:', this.cartItems);
				} catch (error) {
					console.error('解析购物车商品信息失败:', error);
					this.cartItems = [];
				}
			}
			
			// 获取店铺信息
			if (option.shopInfo) {
				try {
					this.shopInfo = JSON.parse(decodeURIComponent(option.shopInfo));
					console.log('接收到的店铺信息:', this.shopInfo);
				} catch (error) {
					console.error('解析店铺信息失败:', error);
					this.shopInfo = {};
				}
			}
			
			// 加载配送信息和距离信息
			await this.loadSendInfo();
			await this.loadDistanceInfo();
		},
		methods: {
			// 加载配送信息
			async loadSendInfo() {
				try {
					const userId = uni.getStorageSync('userId') || '488004418403438592';
					const sellerId = '194741188828467200'; // 默认商家ID，实际应该从订单数据中获取
					
					const requestData = {
						sellerUserId: sellerId,
						userId: userId
					};
					
					console.log('获取配送信息请求参数:', requestData);
					
					const result = await getSendInfo(requestData);
					console.log('配送信息响应:', result);
					
					if (result && result.head && result.head.respCode === '0000000') {
						this.sendInfo = result.body;
						
						// 更新地址信息
						if (result.body.address) {
							const addr = result.body.address;
							this.addressData = {
								name: addr.consignee || this.addressData.name,
								mobile: addr.contactNumber || this.addressData.mobile,
								addressName: addr.detailedAddress || this.addressData.addressName,
								address: `${addr.provinceName || ''}${addr.cityName || ''}${addr.districtName || ''}${addr.detailedAddress || ''}`,
								area: addr.houseNumber || this.addressData.area,
								default: addr.isDefault === '1',
								id: addr.id
							};
						}
					} else {
						console.error('获取配送信息失败:', result);
					}
				} catch (error) {
					console.error('加载配送信息失败:', error);
				}
			},
			
			// 加载距离信息
			async loadDistanceInfo() {
				try {
					if (!this.addressData.id || !this.proOrderId) {
						console.log('缺少地址ID或预订单ID，跳过距离查询');
						return;
					}
					
					const sellerId = '194741188828467200'; // 默认商家ID
					
					const requestData = {
						addressId: this.addressData.id,
						sellerUserId: sellerId,
						proOrderId: this.proOrderId
					};
					
					console.log('获取距离信息请求参数:', requestData);
					
					const result = await getDistance(requestData);
					console.log('距离信息响应:', result);
					
					if (result && result.head && result.head.respCode === '0000000') {
						this.distanceInfo = result.body;
					} else {
						console.error('获取距离信息失败:', result);
					}
				} catch (error) {
					console.error('加载距离信息失败:', error);
				}
			},
			
			//显示优惠券面板
			toggleMask(type){
				let timer = type === 'show' ? 10 : 300;
				let	state = type === 'show' ? 1 : 0;
				this.maskState = 2;
				setTimeout(()=>{
					this.maskState = state;
				}, timer)
			},
			numberChange(data) {
				this.number = data.number;
			},
			// 增加数量
			increaseQuantity(index) {
				if (this.cartItems[index]) {
					this.cartItems[index].quantity = (this.cartItems[index].quantity || 1) + 1;
					this.updateTotalMoney();
				}
			},
			// 减少数量
			decreaseQuantity(index) {
				if (this.cartItems[index] && this.cartItems[index].quantity > 1) {
					this.cartItems[index].quantity = this.cartItems[index].quantity - 1;
					this.updateTotalMoney();
				}
			},
			// 更新总金额
			updateTotalMoney() {
				let total = 0;
				this.cartItems.forEach(item => {
					total += (item.price || 0) * (item.quantity || 1);
				});
				this.totalMoney = total.toFixed(2);
			},
			selectDeliveryType(type) {
				this.deliveryType = type;
				// 切换配送方式时重新计算距离
				this.loadDistanceInfo();
			},
			changePayType(type){
				this.payType = type;
			},
			async submit(){
				// 添加用户类型检查逻辑
				const ut = uni.getStorageSync('userType')
				if (String(ut) === '2') {
					if (!this.loginRedirected) {
						this.loginRedirected = true
						uni.navigateTo({ url: '/pages/login/login' })
					return

					}
				}
				
				try {
					// 数据验证
					if (!this.proOrderId) {
						uni.showToast({
							title: '缺少预订单ID',
							icon: 'none'
						});
						return;
					}

					// 只有在配送方式为送货时才需要验证收货地址
					if (this.deliveryType === 'delivery' && !this.addressData.id) {
						uni.showToast({
							title: '请选择收货地址',
							icon: 'none'
						});
						return;
					}

					// 显示加载提示
					uni.showLoading({
						title: '正在提交订单...',
						mask: true
					});

					// 获取用户ID
					const userId = uni.getStorageSync('userId') || '488004838735613952';

					// 确定配送方式: 1-自提 2-配送 3-无
					const sendType = this.deliveryType === 'pickup' ? '1' : '2';

					// 获取距离信息
					const sendDistance = this.distanceInfo?.sendDistance || '';
					const distance = this.distanceInfo?.distance || '';

					// 构建店铺备注JSON
					// 格式: [{"sellerUserId":"xxx","remark":"xxx"}]
					const remarkList = [];
					if (this.shopInfo.shopId || this.sendInfo?.storeDetails?.[0]?.sellerUserId) {
						remarkList.push({
							sellerUserId: this.shopInfo.shopId || this.sendInfo.storeDetails[0].sellerUserId,
							remark: this.remark || ''
						});
					}
					const jsonStr = JSON.stringify(remarkList);

					// 构建请求参数
					const requestData = {
						proOrderId: this.proOrderId,
						addressId: this.addressData.id,
						sendType: sendType,
						sendDistance: sendDistance,
						distance: distance,
						jsonStr: jsonStr,
						userId: userId
					};
					
					// 如果有桌号，加入桌号mdcCode
					const tableNumber = uni.getStorageSync('tableNumber');
					if (tableNumber) {
						requestData.mdcCode = tableNumber;
					}

					console.log('提交订单请求参数:', requestData);

					// 调用提交订单接口
					const result = await this.$http.order.proInsertOrder(requestData);

					console.log('提交订单响应:', result);

					// 隐藏加载提示
					uni.hideLoading();

					// 处理响应
					if (result && result.head && result.head.respCode === '0000000') {
						// 订单提交成功
						const body = result.body;

						uni.showToast({
							title: '订单提交成功',
							icon: 'success',
							duration: 1500
						});

						// 跳转到支付页面，传递订单信息
						setTimeout(() => {
							// 获取shopId
							const shopId = this.shopInfo.shopId || this.sendInfo?.storeDetails?.[0]?.sellerUserId || '';

							// 准备支付方式参数，过滤出支付宝和state为1的支付方式
							let payMethods = [];
							if (body.methodList && Array.isArray(body.methodList)) {
								payMethods = body.methodList.filter(method => {
									return method.type != '2' || method.state === '2';
								});
							}

							uni.redirectTo({
								url: `/pages/money/pay?orderIds=${body.orderIds}&totalAmount=${body.totalAmount}&orderAmount=${body.orderAmount}&sendType=${body.sendType}&shopId=${shopId}&payMethods=${encodeURIComponent(JSON.stringify(payMethods))}`
							});
						}, 1500);

					} else {
						// 订单提交失败
						uni.showToast({
							title: result?.head?.respContent || '订单提交失败',
							icon: 'none',
							duration: 2000
						});
					}

				} catch (error) {
					console.error('提交订单失败:', error);
					uni.hideLoading();
					uni.showToast({
						title: '订单提交失败，请重试',
						icon: 'none',
						duration: 2000
					});
				}
			},
			stopPrevent(){},
			// 获取商品总数量
			getTotalQuantity() {
				return this.cartItems.reduce((total, item) => total + (item.quantity || 1), 0);
			},
			// 获取原价总额
			getOriginalPrice() {
				let total = 0;
				this.cartItems.forEach(item => {
					const originalPrice = item.originalPrice || item.price || 0;
					total += originalPrice * (item.quantity || 1);
				});
				return total.toFixed(2);
			},
			// 显示备注弹窗
			showRemarkModal() {
				this.tempRemark = this.remark;
				this.showRemarkPopup = true;
			},
			// 隐藏备注弹窗
			hideRemarkModal() {
				this.showRemarkPopup = false;
				this.tempRemark = '';
			},
			// 确认备注
			confirmRemark() {
				this.remark = this.tempRemark;
				this.showRemarkPopup = false;
				uni.showToast({
					title: '备注已保存',
					icon: 'success',
					duration: 1500
				});
			}
		}
	}
</script>

<style lang="scss">
	// 定义变量
	$base-color: #FA4D0E;
	$font-color-dark: #333333;
	$font-color-base: #666666;
	$font-color-light: #999999;

	page {
		background: #F5F5F5;
		padding-bottom: 184upx;
	}

	.page-container {
		width: 100%;
		min-height: 100vh;
		background: #F5F5F5;
	}

	.address-section {
		margin: 20upx;
		background: white;
		border-radius: 8upx;
		position: relative;
		overflow: hidden;

		.address-content {
			display: flex;
			align-items: flex-start;
			padding: 34upx 20upx;
		}

		.address-icon {
			width: 64upx;
			height: 64upx;
			display: flex;
			align-items: center;
			justify-content: center;
			margin-top: 4upx;

			.address-icon-image {
				width: 48upx;
				height: 48upx;
			}
		}

		.address-info {
			flex: 1;
			margin-left: 20upx;
		}

		.user-info {
			display: flex;
			align-items: center;
			margin-bottom: 16upx;

			.name {
				font-size: 32upx;
				color: #333333;
				font-weight: 400;
				margin-right: 40upx;
			}

			.mobile {
				font-size: 32upx;
				color: #333333;
				font-weight: 400;
			}
		}

		.address-text {
			font-size: 28upx;
			color: #333333;
			line-height: 1.4;
			margin-left: 0;
		}

		.arrow-right {
			font-size: 32upx;
			color: #999;
			margin-right: 20upx;
			align-self: center;
		}

		.address-decoration {
			height: 10upx;
			display: flex;
			align-items: center;
		}

		.decoration-line {
			width: 100%;
			height: 100%;
			object-fit: repeat;
		}
	}

	.goods-section {
		margin: 20upx;
		background: white;
		border-radius: 8upx;
		overflow: hidden;

		.shop-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 20upx 18upx;
			border-bottom: 1px solid #EFEFEF;

			.shop-info {
				display: flex;
				align-items: center;

				.shop-name {
					font-size: 28upx;
					color: #333333;
					margin-right: 12upx;
				}

				.icon-you {
					font-size: 24upx;
					color: #999;
				}
			}

			.shop-distance {
				font-size: 24upx;
				color: #FA4D0E;
			}
		}

		.goods-list {
			padding: 18upx;
		}

		.goods-item {
			display: flex;
			margin-bottom: 36upx;

			.goods-image {
				width: 172upx;
				height: 172upx;
				border-radius: 12upx;
				overflow: hidden;
				background: #F5F5F5;

				image {
					width: 100%;
					height: 100%;
					object-fit: cover;
				}
			}

			.goods-info {
				flex: 1;
				margin-left: 24upx;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
			}

			.goods-title-row {
				display: flex;
				align-items: flex-start;
				margin-bottom: 8upx;

				.group-tag {
					width: 40upx;
					height: 40upx;
					background: #FA4D0E;
					border-radius: 8rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 28upx;
					color: white;
					margin-right: 12upx;
					flex-shrink: 0;
				}

				.goods-title {
					font-size: 28upx;
					color: #333333;
					line-height: 1.4;
					flex: 1;
				}
			}

			.goods-spec {
				font-size: 24upx;
				color: #666666;
				margin-bottom: 16upx;
			}

			.price-row {
				display: flex;
				align-items: center;
				justify-content: space-between;

				.price-info {
					display: flex;
					align-items: baseline;

					.price-symbol {
						font-size: 28upx;
						color: #FA4D0E;
					}

					.price-value {
						font-size: 32upx;
						color: #FA4D0E;
						font-weight: 500;
					}
				}

				.quantity-control {
					display: flex;
					flex-direction: column;
					align-items: center;
					width: 160upx;
					height: 40upx;
					position: relative;

					.quantity-btn {
						width: 40upx;
						height: 40upx;
						display: flex;
						align-items: center;
						justify-content: center;
						font-size: 16upx;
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
						width: 80upx;
						height: 80upx;
						display: flex;
						align-items: center;
						justify-content: center;
						font-size: 32upx;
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
		}

		.notice-bar {
			margin: 20upx 0;
			padding: 6upx 24upx;
			background: rgba(254, 159, 29, 0.15);
			border-radius: 32upx;
			width: fit-content;

			.notice-text {
				font-size: 20upx;
				color: #FE9F1D;
			}
		}
	}
	.order-info-section {
		margin: 20upx;
		background: white;
		border-radius: 8upx;
		overflow: hidden;

		.discount-notice {
			background: #FFEEE7;
			padding: 20upx;
			position: relative;

			.discount-text {
				font-size: 28upx;
				color: #FA4D0E;
			}
		}

		.order-detail {
			padding: 20upx;

			.detail-row {
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 28upx 0;
				border-bottom: 1px solid #EFEFEF;

				&:last-child {
					border-bottom: none;
				}

				.detail-label {
					font-size: 28upx;
					color: #666666;
				}

				.detail-value {
					font-size: 28upx;
					color: #333333;
				}

				.remark-row {
					display: flex;
					align-items: center;

					.remark-placeholder {
						font-size: 28upx;
						color: #999999;
						margin-right: 12upx;
						
						&.has-content {
							color: #333333;
						}
					}

					.icon-you {
						font-size: 24upx;
						color: #999;
					}
				}

				.delivery-options {
					display: flex;
					align-items: center;

					.delivery-option {
						display: flex;
						align-items: center;
						margin-left: 24upx;
						cursor: pointer;

						&:first-child {
							margin-left: 0;
						}

						.radio-circle {
							width: 32upx;
							height: 32upx;
							border: 2upx solid #CCCCCC;
							border-radius: 50%;
							margin-right: 12upx;
							position: relative;
							background: white;

							&.active {
								border: 6upx solid #FA4D0E;
							}
						}

						.delivery-text {
							font-size: 28upx;
							color: #333333;
						}
					}
				}
			}
		}
	}
		
	.weather-notice {
		margin: 20upx;
		padding: 20upx;
		background: #FFEEE7;
		border-radius: 8upx;
		
		.weather-notice-text {
			color: #FA4D0E;
			font-feature-settings: 'liga' off, 'clig' off;
			font-family: "PingFang SC";
			font-style: normal;
			font-weight: 400;
			line-height: normal;
			letter-spacing: -0.24px;
			font-size: 32upx;
		}
	}
	
	/* 支付列表 */
	.pay-list{
		padding-left: 40upx;
		margin-top: 16upx;
		background: #fff;
		.pay-item{
			display: flex;
			align-items: center;
			padding-right: 20upx;
			line-height: 1;
			height: 110upx;	
			position: relative;
		}
		.icon-weixinzhifu{
			width: 80upx;
			font-size: 40upx;
			color: #6BCC03;
		}
		.icon-alipay{
			width: 80upx;
			font-size: 40upx;
			color: #06B4FD;
		}
		.icon-xuanzhong2{
			display: flex;
			align-items: center;
			justify-content: center;
			width: 60upx;
			height: 60upx;
			font-size: 40upx;
			color: $base-color;
		}
		.tit{
			font-size: 32upx;
			color: $font-color-dark;
			flex: 1;
		}
	}
	
	.footer {
		position: fixed;
		left: 0;
		bottom: 0;
		width: 100%;
		background: white;
		z-index: 999;
		box-shadow: 0 -2upx 10upx rgba(0, 0, 0, 0.1);
		display: flex;
		align-items: center;
		padding: 20upx;

		.total-info {
			flex: 1;
			padding: 0;

			.total-price {
				display: flex;
				align-items: baseline;
				margin-bottom: 8upx;

				.total-label {
					font-size: 28upx;
					color: #333333;
					margin-right: 16upx;
				}

				.price-symbol {
					font-size: 28upx;
					color: #FA4D0E;
				}

				.price-amount {
					font-size: 32upx;
					color: #FA4D0E;
					font-weight: 500;
				}
			}

			.total-detail {
				display: flex;
				align-items: center;

				.item-count {
					font-size: 24upx;
					color: #999999;
					margin-right: 20upx;
				}

				.original-price {
					font-size: 24upx;
					color: #999999;
				}
			}
		}

		.submit-btn {
			width: 320upx;
			height: 80upx;
			background: #FA4D0E;
			border-radius: 16upx;
			display: flex;
			align-items: center;
			justify-content: center;
			margin-left: 20upx;

			.submit-text {
				font-size: 28upx;
				color: white;
				font-weight: 500;
			}
		}
	}
	
	/* 优惠券面板 */
	.mask{
		display: flex;
		align-items: flex-end;
		position: fixed;
		left: 0;
		top: var(--window-top);
		bottom: 0;
		width: 100%;
		background: rgba(0,0,0,0);
		z-index: 9995;
		transition: .3s;
		
		.mask-content{
			width: 100%;
			min-height: 30vh;
			max-height: 70vh;
			background: #f3f3f3;
			transform: translateY(100%);
			transition: .3s;
			overflow-y:scroll;
		}
		&.none{
			display: none;
		}
		&.show{
			background: rgba(0,0,0,.4);
			
			.mask-content{
				transform: translateY(0);
			}
		}
	}

	/* 优惠券列表 */
	.coupon-item{
		display: flex;
		flex-direction: column;
		margin: 20upx 24upx;
		background: #fff;
		.con{
			display: flex;
			align-items: center;
			position: relative;
			height: 120upx;
			padding: 0 30upx;
			&:after{
				position: absolute;
				left: 0;
				bottom: 0;
				content: '';
				width: 100%;
				height: 0;
				border-bottom: 1px dashed #f3f3f3;
				transform: scaleY(50%);
			}
		}
		.left{
			display: flex;
			flex-direction: column;
			justify-content: center;
			flex: 1;
			overflow: hidden;
			height: 100upx;
		}
		.title{
			font-size: 32upx;
			color: $font-color-dark;
			margin-bottom: 10upx;
		}
		.time{
			font-size: 24upx;
			color: $font-color-light;
		}
		.right{
			display: flex;
			flex-direction: column;
			justify-content: center;
			align-items: center;
			font-size: 26upx;
			color: $font-color-base;
			height: 100upx;
		}
		.price{
			font-size: 44upx;
			color: $base-color;
			&:before{
				content: '￥';
				font-size: 34upx;
			}
		}
		.tips{
			font-size: 24upx;
			color: $font-color-light;
			line-height: 60upx;
			padding-left: 30upx;
		}
		.circle{
			position: absolute;
			left: -6upx;
			bottom: -10upx;
			z-index: 10;
			width: 20upx;
			height: 20upx;
			background: #f3f3f3;
			border-radius: 100px;
			&.r{
				left: auto;
				right: -6upx;
			}
		}
	}

	/* 订单备注弹窗 */
	.remark-modal {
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
		
		.remark-modal-content {
			width: 640upx;
			background: #fff;
			border-radius: 16upx;
			overflow: hidden;
			
			.remark-modal-header {
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 32upx 32upx 0;
				
				.remark-modal-title {
					font-size: 32upx;
					color: #333333;
					font-weight: 500;
				}
				
				.remark-modal-close {
					font-size: 48upx;
					color: #999999;
					width: 60upx;
					height: 60upx;
					display: flex;
					align-items: center;
					justify-content: center;
				}
			}
			
			.remark-modal-body {
				padding: 32upx;
				
				.remark-textarea {
					width: 100%;
					min-height: 200upx;
					padding: 20upx;
					border: 2upx solid #EFEFEF;
					border-radius: 12upx;
					font-size: 28upx;
					color: #333333;
					line-height: 1.5;
					box-sizing: border-box;
					background: #FAFAFA;
					
					&:focus {
						border-color: #FA4D0E;
						background: #fff;
					}
				}
				
				.remark-count {
					text-align: right;
					font-size: 24upx;
					color: #999999;
					margin-top: 12upx;
				}
			}
			
			.remark-modal-footer {
				display: flex;
				border-top: 2upx solid #EFEFEF;
				
				.remark-cancel-btn,
				.remark-confirm-btn {
					flex: 1;
					height: 88upx;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 28upx;
					border: none;
					background: transparent;
					
					&::after {
						border: none;
					}
				}
				
				.remark-cancel-btn {
					color: #666666;
					border-right: 2upx solid #EFEFEF;
				}
				
				.remark-confirm-btn {
					color: #FA4D0E;
					font-weight: 500;
				}
			}
		}
	}

</style>
