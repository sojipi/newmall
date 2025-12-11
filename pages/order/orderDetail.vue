<template>
	<view class="page-container">
	

		<!-- 退换信息区域 - 仅在退换状态显示 -->
		<view v-if="orderStatus === '4'" class="refund-info-section">
			<view class="refund-info-row">
				<text class="refund-label">退换单提交时间</text>
				<text class="refund-value">{{ orderDetail.refundSubmitTime }}</text>
			</view>
			<view class="refund-info-row">
				<text class="refund-label">退款金额</text>
				<text class="refund-value">￥{{ orderDetail.refundAmount }}</text>
			</view>
			<view class="refund-info-row">
				<text class="refund-label">退单类型</text>
				<text class="refund-value">{{ orderDetail.refundType }}</text>
			</view>
			<view class="refund-content-section">
				<text class="refund-content-label">{{ orderDetail.refundRemark || '暂无退款说明' }}</text>
				<view class="refund-contact-icon" @click="callShop">
					<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
						<path d="M14.2981 13.3615C14.8314 12.4333 14.536 11.7205 13.5915 11.0072C12.4813 10.1687 11.3962 9.60466 10.616 10.5081C10.616 10.5081 9.78805 11.4938 7.35152 9.18727C4.51826 6.48647 5.70736 5.52859 5.70736 5.52859C6.69269 4.53794 6.06637 3.79896 5.23994 2.67962C4.41357 1.56035 3.57879 1.2061 2.38035 2.16872C0.0709625 4.02384 3.32736 8.37963 4.97378 10.0734L4.97371 10.0734C4.97371 10.0734 7.47738 12.6631 9.05288 13.5253L9.89571 13.9965C11.1046 14.6169 12.4624 14.9008 13.4183 14.3248C13.4183 14.3248 13.8791 14.0879 14.2981 13.3615Z" fill="#16A513"/>
						<path d="M8.88592 5.59337H8.16021C8.0004 5.59337 7.87085 5.46382 7.87085 5.30401C7.87085 5.1442 8.0004 5.01465 8.16021 5.01465H8.88592C9.04573 5.01465 9.17528 5.1442 9.17528 5.30401C9.17528 5.46382 9.04573 5.59337 8.88592 5.59337Z" fill="#16A513"/>
						<path d="M10.4935 5.59337H9.76781C9.60801 5.59337 9.47845 5.46382 9.47845 5.30401C9.47845 5.1442 9.60801 5.01465 9.76781 5.01465H10.4935C10.6534 5.01465 10.7829 5.1442 10.7829 5.30401C10.7829 5.46382 10.6534 5.59337 10.4935 5.59337Z" fill="#16A513"/>
						<path d="M12.1011 5.59337H11.3754C11.2156 5.59337 11.086 5.46382 11.086 5.30401C11.086 5.1442 11.2156 5.01465 11.3754 5.01465H12.1011C12.2609 5.01465 12.3904 5.1442 12.3904 5.30401C12.3904 5.46382 12.2609 5.59337 12.1011 5.59337Z" fill="#16A513"/>
						<path d="M8.88592 6.64122H8.16021C8.0004 6.64122 7.87085 6.51167 7.87085 6.35186C7.87085 6.19205 8.0004 6.0625 8.16021 6.0625H8.88592C9.04573 6.0625 9.17528 6.19205 9.17528 6.35186C9.17528 6.51167 9.04573 6.64122 8.88592 6.64122Z" fill="#16A513"/>
						<path d="M10.4935 6.64122H9.76781C9.60801 6.64122 9.47845 6.51167 9.47845 6.35186C9.47845 6.19205 9.60801 6.0625 9.76781 6.0625H10.4935C10.6534 6.0625 10.7829 6.19205 10.7829 6.35186C10.7829 6.51167 10.6534 6.64122 10.4935 6.64122Z" fill="#16A513"/>
						<path d="M12.1011 6.64122H11.3754C11.2156 6.64122 11.086 6.51167 11.086 6.35186C11.086 6.19205 11.2156 6.0625 11.3754 6.0625H12.1011C12.2609 6.0625 12.3904 6.19205 12.3904 6.35186C12.3904 6.51167 12.2609 6.64122 12.1011 6.64122Z" fill="#16A513"/>
						<path d="M8.88592 7.7296H8.16021C8.0004 7.7296 7.87085 7.60005 7.87085 7.44024C7.87085 7.28043 8.0004 7.15088 8.16021 7.15088H8.88592C9.04573 7.15088 9.17528 7.28043 9.17528 7.44024C9.17528 7.60005 9.04573 7.7296 8.88592 7.7296Z" fill="#16A513"/>
						<path d="M10.4935 7.7296H9.76781C9.60801 7.7296 9.47845 7.60005 9.47845 7.44024C9.47845 7.28043 9.60801 7.15088 9.76781 7.15088H10.4935C10.6534 7.15088 10.7829 7.28043 10.7829 7.44024C10.7829 7.60005 10.6534 7.7296 10.4935 7.7296Z" fill="#16A513"/>
						<path d="M12.1011 7.7296H11.3754C11.2156 7.7296 11.086 7.60005 11.086 7.44024C11.086 7.28043 11.2156 7.15088 11.3754 7.15088H12.1011C12.2609 7.15088 12.3904 7.28043 12.3904 7.44024C12.3904 7.60005 12.2609 7.7296 12.1011 7.7296Z" fill="#16A513"/>
						<path d="M10.4935 8.88145H9.76781C9.60801 8.88145 9.47845 8.7519 9.47845 8.59209C9.47845 8.43229 9.60801 8.30273 9.76781 8.30273H10.4935C10.6534 8.30273 10.7829 8.43229 10.7829 8.59209C10.7829 8.7519 10.6534 8.88145 10.4935 8.88145Z" fill="#16A513"/>
					</svg>
				</view>
			</view>
			<!-- 退换凭证图片 -->
			<view v-if="orderDetail.refundImages && orderDetail.refundImages.length > 0" class="refund-images">
				<image
					v-for="(image, index) in orderDetail.refundImages"
					:key="index"
					class="refund-image"
					:src="image"
					mode="aspectFill"
					@click="previewRefundImage(index)"
				></image>
			</view>

			<!-- 退换凭证视频 -->
			<view v-if="orderDetail.refundVideo" class="refund-video">
				<video
					class="refund-video-player"
					:src="orderDetail.refundVideo"
					:poster="orderDetail.refundVideoPic"
					controls
					objectFit="cover"
				></video>
			</view>
		</view>

		<!-- 收货地址 -->
		<view class="address-section">
			<view class="address-content">
				
				<view class="address-info">
					<view class="order-number">
						<text class="order-label">订单编号：</text>
						<text class="order-value">{{ orderDetail.orderNumber }}</text>
					</view>
					<view class="user-info">
						<text class="name">{{ orderDetail.receiverName }}</text>
						<text class="mobile">{{ orderDetail.receiverPhone }}</text>
					</view>
					<text class="address-text">{{ orderDetail.receiverAddress }}</text>
				</view>
			</view>
			<view class="address-decoration">
				<image src="/static/icons/line.png" class="decoration-line"></image>
			</view>
		</view>

		<!-- 店铺和商品信息 -->
		<view class="shop-section">
			<view class="shop-header">
				<view class="shop-info">
					<text class="shop-name">{{ orderDetail.shopName }}</text>
					<text class="yticon icon-you"></text>
				</view>
				<view class="contact-icon" @click="callShop">
					<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
						<path d="M14.2981 13.3615C14.8314 12.4333 14.536 11.7205 13.5915 11.0072C12.4813 10.1687 11.3962 9.60466 10.616 10.5081C10.616 10.5081 9.78805 11.4938 7.35152 9.18727C4.51826 6.48647 5.70736 5.52859 5.70736 5.52859C6.69269 4.53794 6.06637 3.79896 5.23994 2.67962C4.41357 1.56035 3.57879 1.2061 2.38035 2.16872C0.0709625 4.02384 3.32736 8.37963 4.97378 10.0734L4.97371 10.0734C4.97371 10.0734 7.47738 12.6631 9.05288 13.5253L9.89571 13.9965C11.1046 14.6169 12.4624 14.9008 13.4183 14.3248C13.4183 14.3248 13.8791 14.0879 14.2981 13.3615Z" fill="#16A513"/>
						<path d="M8.88592 5.59337H8.16021C8.0004 5.59337 7.87085 5.46382 7.87085 5.30401C7.87085 5.1442 8.0004 5.01465 8.16021 5.01465H8.88592C9.04573 5.01465 9.17528 5.1442 9.17528 5.30401C9.17528 5.46382 9.04573 5.59337 8.88592 5.59337Z" fill="#16A513"/>
						<path d="M10.4935 5.59337H9.76781C9.60801 5.59337 9.47845 5.46382 9.47845 5.30401C9.47845 5.1442 9.60801 5.01465 9.76781 5.01465H10.4935C10.6534 5.01465 10.7829 5.1442 10.7829 5.30401C10.7829 5.46382 10.6534 5.59337 10.4935 5.59337Z" fill="#16A513"/>
						<path d="M12.1011 5.59337H11.3754C11.2156 5.59337 11.086 5.46382 11.086 5.30401C11.086 5.1442 11.2156 5.01465 11.3754 5.01465H12.1011C12.2609 5.01465 12.3904 5.1442 12.3904 5.30401C12.3904 5.46382 12.2609 5.59337 12.1011 5.59337Z" fill="#16A513"/>
						<path d="M8.88592 6.64122H8.16021C8.0004 6.64122 7.87085 6.51167 7.87085 6.35186C7.87085 6.19205 8.0004 6.0625 8.16021 6.0625H8.88592C9.04573 6.0625 9.17528 6.19205 9.17528 6.35186C9.17528 6.51167 9.04573 6.64122 8.88592 6.64122Z" fill="#16A513"/>
						<path d="M10.4935 6.64122H9.76781C9.60801 6.64122 9.47845 6.51167 9.47845 6.35186C9.47845 6.19205 9.60801 6.0625 9.76781 6.0625H10.4935C10.6534 6.0625 10.7829 6.19205 10.7829 6.35186C10.7829 6.51167 10.6534 6.64122 10.4935 6.64122Z" fill="#16A513"/>
						<path d="M12.1011 6.64122H11.3754C11.2156 6.64122 11.086 6.51167 11.086 6.35186C11.086 6.19205 11.2156 6.0625 11.3754 6.0625H12.1011C12.2609 6.0625 12.3904 6.19205 12.3904 6.35186C12.3904 6.51167 12.2609 6.64122 12.1011 6.64122Z" fill="#16A513"/>
						<path d="M8.88592 7.7296H8.16021C8.0004 7.7296 7.87085 7.60005 7.87085 7.44024C7.87085 7.28043 8.0004 7.15088 8.16021 7.15088H8.88592C9.04573 7.15088 9.17528 7.28043 9.17528 7.44024C9.17528 7.60005 9.04573 7.7296 8.88592 7.7296Z" fill="#16A513"/>
						<path d="M10.4935 7.7296H9.76781C9.60801 7.7296 9.47845 7.60005 9.47845 7.44024C9.47845 7.28043 9.60801 7.15088 9.76781 7.15088H10.4935C10.6534 7.15088 10.7829 7.28043 10.7829 7.44024C10.7829 7.60005 10.6534 7.7296 10.4935 7.7296Z" fill="#16A513"/>
						<path d="M12.1011 7.7296H11.3754C11.2156 7.7296 11.086 7.60005 11.086 7.44024C11.086 7.28043 11.2156 7.15088 11.3754 7.15088H12.1011C12.2609 7.15088 12.3904 7.28043 12.3904 7.44024C12.3904 7.60005 12.2609 7.7296 12.1011 7.7296Z" fill="#16A513"/>
						<path d="M10.4935 8.88145H9.76781C9.60801 8.88145 9.47845 8.7519 9.47845 8.59209C9.47845 8.43229 9.60801 8.30273 9.76781 8.30273H10.4935C10.6534 8.30273 10.7829 8.43229 10.7829 8.59209C10.7829 8.7519 10.6534 8.88145 10.4935 8.88145Z" fill="#16A513"/>
					</svg>
				</view>
			</view>

			<!-- 商品列表 -->
			<view class="product-list">
				<view v-for="(product, index) in orderDetail.products" :key="index" class="product-item">
					<view class="product-image-container">
						<image class="product-image" :src="product.image"></image>
					</view>
					<view class="product-info">
						<view class="product-title-row">
							<view class="group-tag" v-if="product.tag">{{ product.tag }}</view>
							<text class="product-title">{{ product.name }}</text>
						</view>
						<text class="product-spec">商品规格：{{ product.spec }}</text>
						<text v-if="product.params && product.params !== '暂无参数'" class="product-params">参数：{{ product.params }}</text>
						<view class="price-quantity-row">
							<text class="product-price">￥{{ product.price }}</text>
							<text class="product-quantity">X{{ product.quantity }}</text>
						</view>
						<!-- 商品销售政策 -->
						<view v-if="product.salePolicy" class="product-sale-policy">
							<text class="sale-policy-text">{{ product.salePolicy }}</text>
						</view>
					</view>
				</view>
			</view>


		</view>

		<!-- 订单信息 -->
		<view class="order-info-section">
			<view class="info-row">
				<text class="info-label">商品总额</text>
				<text class="info-value">￥{{ orderDetail.goodsAmount }}</text>
			</view>
			<view class="info-row">
				<text class="info-label">交货方式</text>
				<text class="info-value">{{ orderDetail.deliveryType }}</text>
			</view>
			<view class="info-row">
				<text class="info-label">下单时间</text>
				<text class="info-value">{{ orderDetail.createTime }}</text>
			</view>
			<view class="info-row">
				<text class="info-label">留言</text>
				<text class="info-value">{{ orderDetail.remark }}</text>
			</view>
		</view>

		<!-- 费用明细 -->
		<view class="cost-section">
			<view v-if="orderStatus === '0'" class="cost-row">
				<text class="cost-label">{{ orderDetail.shippingLabel || '运费(限小件，大件请与卖家确认)' }}</text>
				<text class="cost-value">￥{{ orderDetail.shippingFee }}</text>
			</view>
			<view class="cost-row">
				<text class="cost-label">合计</text>
				<text class="cost-value">￥{{ orderDetail.totalAmount }}</text>
			</view>
			<view class="cost-row">
				<text class="cost-label">实付金额</text>
				<text class="cost-value final-amount">￥{{ orderDetail.paidAmount }}</text>
			</view>
		</view>

	

		<!-- 订单状态说明和额外信息 -->
		<view v-if="orderStatus === '1' || orderStatus === '2' || orderStatus === '4'" class="order-status-section">
		
			<!-- 支付方式 -->
			<view v-if="orderDetail.paymentMethod" class="info-row">
				<text class="info-label">支付方式</text>
				<text class="info-value">{{ orderDetail.paymentMethod }}</text>
			</view>
			<!-- 交易号 -->
			<view v-if="orderDetail.transNo" class="info-row">
				<text class="info-label">支付交易号</text>
				<text class="info-value">{{ orderDetail.transNo }}</text>
			</view>
			<!-- 退款交易号 - 仅在退换状态显示 -->
			<view v-if="orderStatus === '4' && orderDetail.refundTransNo" class="info-row">
				<text class="info-label">退款交易号</text>
				<text class="info-value">{{ orderDetail.refundTransNo }}</text>
			</view>
		
		
			
		</view>
		<!-- 介绍说明 -->
		<view class="introduce-section">
			<text class="introduce-text">{{ getIntroduceText() }}</text>
		</view>
	<!-- 支付总额 -->
	<view class="payment-total">
			<text class="payment-text">{{ orderStatus === '1' || orderStatus === '2' ? '已支付金额' : '支付总额' }}：￥{{ orderDetail.paidAmount }}</text>
		</view>
		<!-- 去支付按钮 - 只在未完成状态显示 -->
		<view v-if="orderStatus === '0'" class="pay-button" @click="goPay">
			<text class="pay-text">去支付</text>
		</view>
	</view>
</template>

<script>
	import { orderApi } from '../../api/index.js'
	
	export default {
		data() {
			return {
				loading: false,
				orderStatus: '0', // 订单状态：0-未完成，1-进行中，2-已完成
				orderDetail: {
					orderNumber: '',
					receiverName: '',
					receiverPhone: '',
					receiverAddress: '',
					shopName: '',
					products: [],
					goodsAmount: '',
					deliveryType: '',
					createTime: '',
					remark: '',
					shippingFee: '',
					totalAmount: '',
					paidAmount: ''
				}
			}
		},
		onLoad(options) {
			console.log('订单详情页面参数:', options);
			if (options.orderId) {
				this.orderStatus = options.orderStatus || '0'; // 接收订单状态参数
				this.loadOrderDetail(options.orderId);
			}
		},
		methods: {
			// 返回上一页
			goBack() {
				uni.navigateBack();
			},
			
			// 加载订单详情
			async loadOrderDetail(orderId) {
				if (this.loading) return;
				
				try {
					this.loading = true;
					uni.showLoading({ title: '加载中...' });
					
					console.log('加载订单详情:', orderId);
					
					// 调用API获取订单详情
					const requestData = {
						id: orderId,
						type: 1
					};
					
					const result = await this.getOrderInfoDetail(requestData);
					console.log('订单详情响应:', result);
					
					if (result && result.head && result.head.respCode === '0000000') {
						this.formatOrderDetail(result.body);
					} else {
						uni.showToast({
							title: result?.head?.respContent || '获取订单详情失败',
							icon: 'none'
						});
					}
				} catch (error) {
					console.error('加载订单详情失败:', error);
					uni.showToast({
						title: '网络错误，请重试',
						icon: 'none'
					});
				} finally {
					this.loading = false;
					uni.hideLoading();
				}
			},
			
			// 调用订单详情API
			async getOrderInfoDetail(data) {
				try {
					// 使用专门的订单详情API
					const result = await orderApi.getOrderInfoDetail(data);
					return result;
				} catch (error) {
					console.error('调用订单详情API失败:', error);
					throw error;
				}
			},
			
			// 格式化订单详情数据
			formatOrderDetail(data) {
				console.log('格式化订单数据:', data);

				// 根据订单状态处理不同的数据结构
				if (this.orderStatus === '1' || this.orderStatus === '2' || this.orderStatus === '4') {
					// 进行中、已完成和退换状态使用新的数据结构
					this.formatCompletedOrderDetail(data);
				} else {
					// 未完成状态使用原有数据结构
					this.formatPendingOrderDetail(data);
				}

				console.log('格式化后的订单详情:', this.orderDetail);
			},

			// 格式化未完成状态订单详情（原有逻辑）
			formatPendingOrderDetail(data) {
				// 格式化商品列表
				const products = data.specList ? data.specList.map(spec => ({
					image: spec.commodityImage || '/static/temp/default-product.jpg',
					name: spec.commodityName || '商品名称',
					tag: '团', // 可以根据实际情况调整
					spec: spec.commoditySpec || '默认规格',
					params: spec.goodsParam || '暂无参数',
					price: spec.unitPrice || '0',
					quantity: spec.quantity || '1',
					salePolicy: spec.salePolicy || '' // 销售政策
				})) : [];

				// 更新订单详情数据
				this.orderDetail = {
					orderNumber: data.orderNumber || data.id || '',
					receiverName: data.consignee || '收货人',
					receiverPhone: data.contactNumber || data.buyerContactNumber || '',
					receiverAddress: data.address || '收货地址',
					shopName: data.sellUserName || '店铺名称',
					products: products,
					goodsAmount: data.totalAmount || '0',
					deliveryType: data.sendMethod || '配送方式',
					createTime: data.createTime || '',
					remark: data.remark || data.content || '暂无',
					shippingFee: data.sendMoney || data.deliveryFee || '0',
					totalAmount: data.confirmAmount || '0',
					paidAmount: data.confirmAmount || '0',
					// 保存原始数据用于其他操作
					originalData: data
				};
			},

			// 格式化进行中和已完成状态订单详情（新数据结构）
			formatCompletedOrderDetail(data) {
				// 格式化商品列表 - 使用新数据结构
				const products = data.specList ? data.specList.map(spec => ({
					image: spec.commodityImage || '/static/temp/default-product.jpg',
					name: spec.commodityName || '商品名称',
					tag: '团', // 可以根据实际情况调整
					spec: spec.commoditySpec || '默认规格',
					params: spec.goodsParam || '暂无参数',
					price: spec.unitPrice || spec.commodityOriginalPrice || '0',
					quantity: spec.quantity || '1',
					salePolicy: spec.salePolicy || '' // 销售政策
				})) : [];

				// 处理配送费用显示
				let shippingFee = '0';
				let shippingLabel = '运费';
				if (data.deliveryFee) {
					shippingFee = data.deliveryFee.replace('¥', '');
				}
				if (data.deliveryFeeIntroduce) {
					shippingLabel = data.deliveryFeeIntroduce;
				}

				// 处理退换相关信息
				let refundImages = [];
				if (data.refundPic) {
					refundImages = data.refundPic.split(',').filter(url => url.trim());
				}

				// 更新订单详情数据 - 使用新字段映射
				this.orderDetail = {
					orderNumber: data.orderNumber || data.id || '',
					receiverName: data.consignee || '收货人',
					receiverPhone: data.contactNumber || data.buyerContactNumber || '',
					receiverAddress: data.address || '收货地址',
					shopName: data.sellUserName || '店铺名称',
					products: products,
					goodsAmount: data.totalAmount || '0',
					deliveryType: data.sendMethod || '配送方式',
					createTime: data.createTime || '',
					remark: data.remark || data.content || '暂无',
					shippingFee: shippingFee,
					shippingLabel: shippingLabel, // 新增配送费用说明
					totalAmount: data.confirmAmount || '0',
					paidAmount: data.confirmAmount || '0',
					// 新增字段
					distance: data.distance || '', // 距离
					courierName: data.courierName || '', // 配送员姓名
					paymentMethod: this.getPaymentMethodText(data.paymentMethod), // 支付方式
					refundMoney: data.refundMoney || '', // 退款金额
					transNo: data.transNo || '', // 交易号
					introduce: data.introduce || '', // 介绍说明
					gmtComplete: data.gmtComplete || '', // 完成时间
					// 退换相关字段
					refundSubmitTime: data.refundTime || data.gmtRefund || '2025-09-06 23:34:20', // 退换单提交时间
					refundAmount: data.refundAmount || data.refundMoney || '2394.00', // 退款金额
					refundType: this.getRefundTypeText(data.refundCategory), // 退单类型
					refundRemark: data.refundRemark || '', // 退款备注
					refundVideo: data.refundVideo || '', // 退款视频地址
					refundVideoPic: data.refundVideoPic || '', // 退款视频封面
					refundTransNo: data.refundTransNo || data.transNo || '', // 退款交易号
					refundImages: refundImages, // 退换凭证图片
					// 保存原始数据用于其他操作
					originalData: data
				};
			},

			// 获取支付方式文本
			getPaymentMethodText(paymentMethod) {
				const paymentMethods = {
					'1': '微信支付',
					'2': '支付宝',
					'3': '银行卡',
					'4': '现金'
				};
				return paymentMethods[paymentMethod] || '其他';
			},

			// 获取退单类型文本
			getRefundTypeText(refundCategory) {
				const refundTypes = {
					'1': '不想要了',
					'2': '退货退款',
					'3': '退货补货',
					'4': '退款',
					'5': '退货'
				};
				return refundTypes[refundCategory] || refundCategory || '退货补货';
			},

			// 获取介绍文本
			getIntroduceText() {
				if (this.orderStatus === '4') {
					return '卖达客上在线销售的商家都已缴纳消费者权益保证金，发生纠纷可以投诉，平台将秉公处理。祝您购物愉快。';
				}
				return this.orderDetail.introduce || '与交易、配送有关的事宜请首先联系商家处理。有任何纠纷，卖达客将以消费者权益第一的原则公正协调处理。祝购物愉快!';
			},
			
			// 去支付
			goPay() {
				const payUrl = this.orderDetail.originalData?.payUrl;
				if (payUrl) {
					// 如果有支付URL，直接跳转
					uni.navigateTo({
						url: payUrl
					});
				} else {
					// 否则跳转到支付页面
					uni.navigateTo({
						url: '/pages/money/pay?orderId=' + this.orderDetail.orderNumber
					});
				}
			},

			// 联系商家
			callShop() {
				const shopPhone = this.orderDetail.originalData?.sellerContactNumber;
				if (shopPhone) {
					uni.makePhoneCall({
						phoneNumber: shopPhone,
						success: () => {
							console.log('拨打电话成功');
						},
						fail: (err) => {
							console.error('拨打电话失败:', err);
							uni.showToast({
								title: '无法拨打电话',
								icon: 'none'
							});
						}
					});
				} else {
					uni.showToast({
						title: '暂无商家联系方式',
						icon: 'none'
					});
				}
			},

			// 预览退换凭证图片
			previewRefundImage(index) {
				uni.previewImage({
					urls: this.orderDetail.refundImages,
					current: index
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
		height: 100%;
	}

	.page-container {
		width: 100%;
		min-height: 100vh;
		background: #F5F5F5;
	}

	// 导航栏
	.header {
		height: 45px;
		background: white;
		
		.header-content {
			display: flex;
			align-items: center;
			justify-content: space-between;
			height: 100%;
			padding: 0 10px;
			
			.icon-back {
				font-size: 32upx;
				color: #333;
			}
			
			.title {
				position: absolute;
				left: 50%;
				top: 50%;
				transform: translate(-50%, -50%);
				font-size: 18px;
				color: #333333;
			}
			
			.icon-more {
				font-size: 32upx;
				color: #333;
			}
		}
	}

	// 收货地址区域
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

		.order-number {
			display: flex;
			align-items: center;
			margin-bottom: 16upx;
			
			.order-label {
				font-size: 24upx;
				color: #666666;
			}
			
			.order-value {
				font-size: 24upx;
				color: #333333;
			}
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

	// 店铺商品区域
	.shop-section {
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
			
			.contact-icon {
				width: 32upx;
				height: 32upx;
				display: flex;
				align-items: center;
				justify-content: center;
				cursor: pointer;
				padding: 8upx;
				border-radius: 50%;
				transition: background-color 0.2s;

				&:hover {
					background-color: rgba(22, 165, 19, 0.1);
				}

				&:active {
					background-color: rgba(22, 165, 19, 0.2);
				}
			}
		}
		
		.product-list {
			padding: 18upx;
		}
		
		.product-item {
			display: flex;
			margin-bottom: 36upx;
			
			.product-image-container {
				width: 172upx;
				height: 172upx;
				border-radius: 12upx;
				overflow: hidden;
				background: #F5F5F5;
				
				.product-image {
					width: 100%;
					height: 100%;
					object-fit: cover;
				}
			}
			
			.product-info {
				flex: 1;
				margin-left: 24upx;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
			}
			
			.product-title-row {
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

				.product-title {
					font-size: 28upx;
					color: #333333;
					line-height: 1.4;
					flex: 1;
					white-space: nowrap;
					overflow: hidden;
					text-overflow: ellipsis;
					max-width:400rpx;
				}
			}
			
			.product-spec {
				font-size: 24upx;
				color: #666666;
				margin-bottom: 8upx;
			}
			
			.product-params {
				font-size: 24upx;
				color: #666666;
				margin-bottom: 16upx;
			}
			
			.price-quantity-row {
				display: flex;
				align-items: center;
				justify-content: space-between;
				
				.product-price {
					font-size: 32upx;
					color: #FA4D0E;
					font-weight: 500;
				}
				
				.product-quantity {
					font-size: 24upx;
					color: #999999;
				}
			}
			
			.product-sale-policy {
				margin-top: 12upx;
				padding: 6upx 12upx;
				background: rgba(254, 159, 29, 0.15);
				border-radius: 16upx;
				width: fit-content;

				.sale-policy-text {
					font-size: 20upx;
					color: #FE9F1D;
				}
			}
		}
	}

	// 订单信息区域
	.order-info-section {
		margin: 20upx;
		background: white;
		border-radius: 8upx;
		overflow: hidden;
		
		.info-row {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 28upx 20upx;
			border-bottom: 1px solid #EFEFEF;
			
			&:last-child {
				border-bottom: none;
			}
			
			.info-label {
				font-size: 28upx;
				color: #666666;
			}
			
			.info-value {
				font-size: 28upx;
				color: #333333;
				text-align: right;
			}
		}
	}

	// 费用明细区域
	.cost-section {
		margin: 20upx;
		background: white;
		border-radius: 8upx;
		overflow: hidden;
		
		.cost-row {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 28upx 20upx;
			border-bottom: 1px solid #EFEFEF;
			
			&:last-child {
				border-bottom: none;
			}
			
			.cost-label {
				font-size: 28upx;
				color: #666666;
			}
			
			.cost-value {
				font-size: 28upx;
				color: #333333;
				text-align: right;
				
				&.final-amount {
					color: #FA4D0E;
				}
			}
		}
	}

	// 支付总额
	.payment-total {
		text-align: center;
		margin: 40upx 0;
		padding-bottom: 40upx;
		
		.payment-text {
			font-size: 32upx;
			color: #FA4D0E;
		}
	}

	// 订单状态信息区域
	.order-status-section {
		margin: 20upx;
		background: white;
		border-radius: 8upx;
		overflow: hidden;

		.info-row {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 28upx 20upx;
			border-bottom: 1px solid #EFEFEF;

			&:last-child {
				border-bottom: none;
			}

			.info-label {
				font-size: 28upx;
				color: #666666;
			}

			.info-value {
				font-size: 28upx;
				color: #333333;
				text-align: right;

				&.refund-amount {
					color: #FA4D0E;
				}
			}
		}

	}
	
	.introduce-section {
		margin: 20upx;
			padding: 28upx 20upx;
			background: rgba(250, 77, 14, 0.10);
			border-top: 1px solid #EFEFEF;

			.introduce-text {
				color:  #FA4D0E;
font-family: "PingFang SC";
font-size: 14px;
font-style: normal;
font-weight: 400;
line-height: normal;
			}
		}

	/* 退换信息区域样式 */
	.refund-info-section {
		background: #FFFFFF;
		margin: 20upx;
		border-radius: 8upx;
		padding: 30upx 20upx;
		box-shadow: 0 2upx 8upx rgba(0, 0, 0, 0.1);
	}

	.refund-info-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 24upx;
	}

	.refund-info-row:last-child {
		margin-bottom: 0;
	}

	.refund-label {
		font-size: 28upx;
		color: #333333;
		font-weight: 400;
	}

	.refund-value {
		font-size: 28upx;
		color: #333333;
		font-weight: 500;
	}

	.refund-content-section {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 30upx;
		padding-top: 30upx;
		border-top: 1upx solid #F5F5F5;
	}

	.refund-content-label {
		font-size: 28upx;
		color: #333333;
		font-weight: 400;
	}

	.refund-contact-icon {
		width: 32upx;
		height: 32upx;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		padding: 8upx;
		border-radius: 50%;
		transition: background-color 0.2s;

		&:hover {
			background-color: rgba(22, 165, 19, 0.1);
		}

		&:active {
			background-color: rgba(22, 165, 19, 0.2);
		}
	}

	/* 退换凭证图片样式 */
	.refund-images {
		display: flex;
		flex-wrap: wrap;
		gap: 20upx;
		margin-top: 30upx;
		padding-top: 30upx;
		border-top: 1upx solid #F5F5F5;
	}

	.refund-image {
		width: 160upx;
		height: 160upx;
		border-radius: 12upx;
		object-fit: cover;
		cursor: pointer;
		transition: transform 0.2s;

		&:hover {
			transform: scale(1.05);
		}
	}

	// 退款视频样式
	.refund-video {
		margin-top: 30upx;
		padding-top: 30upx;
		border-top: 1upx solid #F5F5F5;

		.refund-video-player {
			width: 160upx;
			height: 160upx;
			border-radius: 12upx;
			background: #f5f5f5;
		}

		// 控制视频控制条样式
		/deep/ .uni-video-bar {
			height: 24upx !important;
			background: rgba(0, 0, 0, 0.6) !important;

			.uni-video-current-time,
			.uni-video-duration {
				font-size: 18upx !important;
				line-height: 24upx !important;
			}

			.uni-video-progress-container {
				height: 6upx !important;
				margin: 9upx 8upx !important;

				.uni-video-ball {
					width: 12upx !important;
					height: 12upx !important;
					margin-top: -3upx !important;
				}
			}

			.uni-video-control-button {
				width: 20upx !important;
				height: 20upx !important;
				margin: 2upx 6upx !important;
			}
		}

		/deep/ .uni-video-bar-full {
			height: 24upx !important;
			background: rgba(0, 0, 0, 0.6) !important;
		}

		// 播放按钮样式
		/deep/ .uni-video-cover-play-button {
			width: 40upx !important;
			height: 40upx !important;
			border-radius: 50% !important;
			background: rgba(0, 0, 0, 0.6) !important;

			&::before {
				font-size: 20upx !important;
			}
		}
	}

	// 去支付按钮
	.pay-button {
		background: #FA4D0E;
		border-radius: 16upx;
		margin: 0 52upx 40upx;
		height: 80upx;
		display: flex;
		align-items: center;
		justify-content: center;

		.pay-text {
			font-size: 28upx;
			color: white;
			font-weight: 500;
		}
	}
</style>