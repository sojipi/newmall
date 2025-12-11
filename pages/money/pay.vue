<template>
	<view class="pay-container">
		<!-- 支付金额区域 -->
		<view class="amount-section">
			<text class="amount-label">需支付</text>
			<view class="amount-display">
				<text class="currency-symbol">￥</text>
				<text class="amount-value">{{ totalAmount || '0.00' }}</text>
			</view>
		</view>

		<!-- 支付方式选择区域 -->
		<view class="payment-section">
			<view class="payment-card">
				<image src="/static/icons/bg.png" class="payment-bg-image"></image>
				<text class="payment-title">请选择支付方式</text>

				<view class="payment-items-wrapper">
					<!-- 动态显示支付方式列表 -->
					<view
						class="payment-item"
						v-for="(method, index) in paymentMethods"
						:key="index"
						@click="changePayType(method.type)"
					>
						<image :src="method.iconUrl || '/static/icons/check-icon.png'" class="payment-icon"></image>
						<view class="payment-info">
							<text class="payment-name">{{ method.title }}</text>
							<text class="payment-desc" v-if="method.content">{{ method.content }}</text>
						</view>
						<view class="radio-wrapper">
							<view class="radio-circle" :class="{ active: payType === method.type }"></view>
						</view>
					</view>

					<!-- 如果没有支付方式,显示提示 -->
					<view class="no-payment-tip" v-if="paymentMethods.length === 0">
						<text class="tip-text">暂无可用支付方式</text>
 					</view>
				</view>

				<!-- 配送备注 -->
				<view class="remark-section" @click="showRemarkModal">
					<text class="remark-label">配送或其他备注</text>
					<view class="remark-right">
						<text class="remark-text" :class="{ placeholder: !remarkText }">{{ remarkText || '选填' }}</text>
						<image src="/static/icons/chevron-right.png" class="arrow-icon"></image>
					</view>
				</view>
			</view>
		</view>

		<!-- 底部确认按钮 -->
		<view class="confirm-button" @click="confirm">
			<text class="confirm-text">确定支付</text>
		</view>

		<!-- 备注弹窗 -->
		<view class="modal-overlay" v-if="showModal" @click="hideRemarkModal">
			<view class="modal-content" @click.stop>
				<view class="modal-header">
					<text class="modal-title">配送或其他备注</text>
					<view class="modal-close" @click="hideRemarkModal">
						<text class="close-icon">×</text>
					</view>
				</view>
				<view class="modal-body">
					<textarea 
						class="remark-input" 
						v-model="tempRemarkText" 
						placeholder="请输入备注信息..."
						maxlength="200"
						auto-height
					></textarea>
					<text class="char-count">{{ tempRemarkText.length }}/200</text>
				</view>
				<view class="modal-footer">
					<view class="modal-btn cancel" @click="hideRemarkModal">
						<text class="btn-text">取消</text>
					</view>
					<view class="modal-btn confirm" @click="confirmRemark">
						<text class="btn-text">确定</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				payType: 1,
				orderInfo: {},
				showModal: false,
				remarkText: '',
				tempRemarkText: '',
				orderIds: '', // 订单ID
				totalAmount: '', // 总金额
				orderAmount: '', // 订单金额
				sendType: '', // 配送方式
				shopId: '', // 店铺ID
				paymentMethods: [] // 支付方式列表
			};
		},
		computed: {

		},
		onLoad(options) {
			console.log('支付页面参数:', options);

			// 接收订单信息
			this.orderIds = options.orderIds || '';
			this.shopId = options.shopId || '';
			this.totalAmount = options.totalAmount || '';
			this.orderAmount = options.orderAmount || '';
			this.sendType = options.sendType || '';
			this.shopId = options.shopId || '';

			// 接收支付方式列表
			if (options.payMethods) {
				try {
					const payMethods = JSON.parse(decodeURIComponent(options.payMethods));
					if (Array.isArray(payMethods) && payMethods.length > 0) {
						this.paymentMethods = payMethods;
						// 默认选中第一个支付方式
						if (this.paymentMethods.length > 0) {
							this.payType = this.paymentMethods[0].type;
						}
					}
				} catch (e) {
					console.error('解析支付方式列表失败:', e);
				}
			}

			// 如果没有传递支付方式列表，则加载支付方式
			if (this.orderIds && (!this.paymentMethods || this.paymentMethods.length === 0)) {
				this.loadPaymentMethods();
			}
		},

		methods: {
			// 加载支付方式
			async loadPaymentMethods() {
				try {
					uni.showLoading({
						title: '加载中...',
						mask: true
					});

					const requestData = {
						id: this.shopId
					};

					console.log('获取支付方式请求参数:', requestData);

					const result = await this.$http.order.getPayMethod(requestData);

					console.log('获取支付方式响应:', result);

					uni.hideLoading();

					if (result && result.head && result.head.respCode === '0000000') {
						const body = result.body;

						// 根据返回的payType数组构建支付方式列表
						if (body.payType && Array.isArray(body.payType)) {
							// 定义支付方式映射表
							const paymentTypeMap = {
								1: {
									type: 1,
									title: '微信支付',
									content: '使用微信支付',
									iconUrl: '/static/icons/wechat-icon.png'
								},
								2: {
									type: 2,
									title: '款到发货',
									content: '支付完成后发货',
									iconUrl: '/static/icons/pay-first.png'
								},
								3: {
									type: 3,
									title: '月结',
									content: '按月结算付款',
									iconUrl: '/static/icons/monthly-settlement.png'
								},
								4: {
									type: 4,
									title: '货到付款',
									content: '送货上门后付款',
									iconUrl: '/static/icons/cash-on-delivery.png'
								}
							};

							// 根据返回的payType数组筛选可用的支付方式
							this.paymentMethods = body.payType
								.filter(type => paymentTypeMap[type])
								.map(type => paymentTypeMap[type]);

							// 默认选中第一个可用的支付方式
							if (this.paymentMethods.length > 0) {
								this.payType = this.paymentMethods[0].type;
							}

							console.log('可用支付方式:', this.paymentMethods);
						}

						// 更新总金额显示
						if (body.totalAmount) {
							this.totalAmount = body.totalAmount;
						}

						// 保存订单金额
						if (body.orderAmount) {
							this.orderAmount = body.orderAmount;
						}

						// 保存介绍信息
						if (body.introduce) {
							this.orderInfo.introduce = body.introduce;
						}

					} else {
						uni.showToast({
							title: result?.head?.respContent || '获取支付方式失败',
							icon: 'none',
							duration: 2000
						});
					}

				} catch (error) {
					console.error('加载支付方式失败:', error);
					uni.hideLoading();
					uni.showToast({
						title: '加载支付方式失败',
						icon: 'none',
						duration: 2000
					});
				}
			},

			// 根据type获取支付方式信息
			getPaymentMethod(type) {
				return this.paymentMethods.find(method => method.type === type);
			},
			// 返回上一页
			goBack() {
				uni.navigateBack();
			},
			// 选择支付方式
			changePayType(type) {
				this.payType = type;
			},
			// 显示备注弹窗
			showRemarkModal() {
				this.tempRemarkText = this.remarkText;
				this.showModal = true;
			},
			// 隐藏备注弹窗
			hideRemarkModal() {
				this.showModal = false;
			},
			// 确认备注
			confirmRemark() {
				this.remarkText = this.tempRemarkText;
				this.showModal = false;
			},
			// 确认支付
			confirm: async function() {
				try {
					if (!this.orderIds) {
						uni.showToast({ title: '缺少订单ID', icon: 'none' });
						return;
					}
					if (!this.payType) {
						uni.showToast({ title: '请选择支付方式', icon: 'none' });
						return;
					}
					
					uni.showLoading({ title: '提交中...' });
					
					const payload = {
						id: String(this.orderIds),
						payMethod: String(this.payType),
						content: this.remarkText || ''
					};
					
					console.log('提交支付参数:', payload);
					
					let res;
					// 根据支付方式调用不同的接口
					if (this.payType == 1) {
						// 微信支付，调用uploadPay接口
						console.log('调用uploadPay接口，订单金额:', this.totalAmount, '订单ID:', this.orderIds);
						res = await this.$http.order.uploadPay(payload);
					} else {
						// 其他支付方式，调用payForCash接口
						res = await this.$http.order.payForCash(payload);
					}
					
					uni.hideLoading();
					
					if (res && res.head && res.head.respCode === '0000000') {
						// 根据支付方式处理不同的响应
						if (this.payType == 1) {
							// 微信支付，调用微信支付组件
							console.log('微信支付上传成功:', res);
							
							// 检查是否有微信支付参数
						if (res.body) {
							console.log('后端返回的支付参数:', JSON.stringify(res.body));
								try {
									// 构造微信支付参数
									// 处理package参数：如果后端只返回prepay_id，需要组装成prepay_id=xxx格式
									let packageValue = res.body.packageVal || res.body.package;
									console.log('原始package参数:', packageValue);
									if (packageValue && !packageValue.startsWith('prepay_id=')) {
										let cleanPrepayId = res.body.prepayId;
							
										packageValue = `prepay_id=${cleanPrepayId}`;
										console.log('组装后的package参数:', packageValue);
									}
									
									const payParams = {
										timeStamp: res.body.timeStamp || String(Date.now()).slice(0, 10),
										nonceStr: res.body.nonceStr || res.body.nonce_str,
										package: packageValue,
										signType: res.body.signType || 'RSA',
										paySign: res.body.sign || res.body.paySign,
										appId: res.body.appid || res.body.appId
									};
									
									console.log('调用微信支付参数:', payParams);
									
									// 调用微信支付
									uni.requestPayment({
										...payParams,
										success: (paymentRes) => {
											console.log('微信支付成功:', paymentRes);
											uni.redirectTo({ url: '/pages/money/paySuccess' });
										},
										fail: (paymentErr) => {
											console.error('微信支付失败:', paymentErr);
											let errorMsg = '支付失败';
											if (paymentErr.errMsg) {
												errorMsg = paymentErr.errMsg.includes('cancel') ? '用户取消支付' : paymentErr.errMsg;
											}
											uni.showToast({ 
												title: errorMsg, 
												icon: 'none' 
											});
										}
									});
									
								} catch (paymentError) {
									console.error('微信支付调用异常:', paymentError);
									uni.showToast({ 
										title: '支付调用失败', 
										icon: 'none' 
									});
								}
							} else {
								console.error('缺少微信支付参数');
								uni.showToast({ 
									title: '支付参数错误', 
									icon: 'none' 
								});
							}
						} else {
							// 其他支付方式，直接跳转到成功页面
							uni.redirectTo({ url: '/pages/money/paySuccess' });
						}
					} else {
						uni.showToast({ 
							title: (res && res.head && res.head.respContent) || '支付提交失败', 
							icon: 'none' 
						});
					}
				} catch (e) {
					console.error('支付提交异常:', e);
					uni.hideLoading();
					uni.showToast({ title: '网络异常，请稍后重试', icon: 'none' });
				}
			},
		}
	}
</script>

<style lang='scss'>
	page {
		background: #F5F5F5;
	}

	.pay-container {
		width: 750upx;
		min-height: 100vh;
		background: white;
		position: relative;
	}

	/* 支付金额区域 */
	.amount-section {
		padding: 60upx 0;
		text-align: center;
		background: white;

		.amount-label {
			font-size: 32upx;
			color: #666666;
			font-family: 'PingFang SC';
			font-weight: 400;
			display: block;
			margin-bottom: 20upx;
		}

		.amount-display {
			display: flex;
			align-items: baseline;
			justify-content: center;

			.currency-symbol {
				font-size: 40upx;
				color: #333333;
				font-family: 'PingFang SC';
				font-weight: 400;
				margin-right: 8upx;
			}

			.amount-value {
				font-size: 92upx;
				color: #333333;
				font-family: 'PingFang SC';
				font-weight: 400;
			}
		}
	}

	/* 支付方式选择区域 */
	.payment-section {
		padding: 30upx;

		.payment-card {
			border-radius: 16upx;
			padding: 0;
			position: relative;
		

		.payment-bg-image {
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			object-fit: cover;
			border-radius: 16upx;
			z-index: 1;
		}

		.payment-title {
			position: relative;
			z-index: 2;
				color: white;
				font-size: 32upx;
				font-family: 'PingFang SC';
				font-weight: 400;
				padding: 40upx 20upx 20upx;
				display: block;
			}

			.payment-items-wrapper {
				background: white;
				margin: 20upx;
				border-radius: 16upx;
				overflow: hidden;
				position: relative;
				z-index: 2;
			}

			.payment-item {
				background: white;
				margin: 0;
				border-radius: 0;
				padding: 28upx 20upx;
				display: flex;
				align-items: center;
				position: relative;

				.payment-icon {
					width: 60upx;
					height: 60upx;
					margin-right: 20upx;
					flex-shrink: 0;
				}

				.payment-info {
					flex: 1;

					.payment-name {
						font-size: 28upx;
						color: #333333;
						font-family: 'PingFang SC';
						font-weight: 400;
						display: block;
						margin-bottom: 8upx;
					}

					.payment-desc {
						font-size: 24upx;
						color: rgba(0, 0, 0, 0.48);
						font-family: 'PingFang SC';
						font-weight: 400;
						display: block;
						line-height: 1.4;
					}
				}

				.radio-wrapper {
					width: 48upx;
					height: 48upx;
					display: flex;
					align-items: center;
					justify-content: center;

					.radio-circle {
						width: 32upx;
						height: 32upx;
						border: 2upx solid #CCCCCC;
						border-radius: 50%;
						position: relative;
						background: white;

						&.active {
							border: none;
							background: #FA4D0E;

							&::after {
								content: '✓';
								position: absolute;
								top: 50%;
								left: 50%;
								transform: translate(-50%, -50%);
								color: white;
								font-size: 20upx;
								font-weight: bold;
								line-height: 1;
							}
						}
					}
				}

				/* 分割线 */
				&:not(:last-of-type)::after {
					content: '';
					position: absolute;
					bottom: 0;
					left: 100upx;
					right: 20upx;
					height: 1upx;
					background: #F3F3F3;
				}
			}

			.no-payment-tip {
				padding: 60upx 20upx;
				text-align: center;

				.tip-text {
					font-size: 28upx;
					color: #999999;
				}
			}

			.remark-section {
				background: white;
				margin: 0 20upx 20upx;
				border-radius: 16upx;
				padding: 28upx 20upx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				position: relative;
				z-index: 2;

				.remark-label {
					font-size: 28upx;
					color: #666666;
					font-family: 'PingFang SC';
					font-weight: 400;
				}

				.remark-right {
					display: flex;
					align-items: center;

					.remark-text {
						font-size: 28upx;
						color: #333333;
						font-family: 'PingFang SC';
						font-weight: 400;
						margin-right: 16upx;
						max-width: 400upx;
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;

						&.placeholder {
							color: #999999;
						}
					}

					.arrow-icon {
						width: 24upx;
						height: 24upx;
					}
				}
			}
		}
	}

	/* 底部确认按钮 */
	.confirm-button {
		position: fixed;
		bottom: 60upx;
		left: 52upx;
		right: 52upx;
		height: 80upx;
		background: #FA4D0E;
		border-radius: 16upx;
		display: flex;
		align-items: center;
		justify-content: center;

		.confirm-text {
			font-size: 28upx;
			color: white;
			font-family: 'PingFang SC';
			font-weight: 400;
		}
	}

	/* 备注弹窗样式 */
	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 9999;
	}

	.modal-content {
		width: 600upx;
		background: white;
		border-radius: 16upx;
		overflow: hidden;
	}

	.modal-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 32upx 24upx;
		border-bottom: 1upx solid #F3F3F3;

		.modal-title {
			font-size: 32upx;
			color: #333333;
			font-weight: 500;
		}

		.modal-close {
			width: 48upx;
			height: 48upx;
			display: flex;
			align-items: center;
			justify-content: center;

			.close-icon {
				font-size: 36upx;
				color: #999999;
			}
		}
	}

	.modal-body {
		padding: 24upx;

		.remark-input {
			width: 100%;
			min-height: 200upx;
			padding: 20upx;
			border: 1upx solid #E5E5E5;
			border-radius: 8upx;
			font-size: 28upx;
			color: #333333;
			background: #FAFAFA;
			box-sizing: border-box;
		}

		.char-count {
			display: block;
			text-align: right;
			font-size: 24upx;
			color: #999999;
			margin-top: 16upx;
		}
	}

	.modal-footer {
		display: flex;
		border-top: 1upx solid #F3F3F3;

		.modal-btn {
			flex: 1;
			height: 88upx;
			display: flex;
			align-items: center;
			justify-content: center;

			&.cancel {
				background: #F5F5F5;

				.btn-text {
					color: #666666;
				}
			}

			&.confirm {
				background: #FA4D0E;

				.btn-text {
					color: white;
				}
			}

			.btn-text {
				font-size: 28upx;
				font-weight: 400;
			}
		}
	}
</style>
