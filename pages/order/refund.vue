<template>
	<view class="page-container">


		<!-- 商品信息 -->
		<view class="product-section">
			<view class="shop-header">
				<view class="shop-info">
					<text class="shop-name">{{ orderDetail.sellUserName || '此处是店铺名称' }}</text>
					<text class="yticon icon-you"></text>
				</view>
			</view>
			
			<view class="product-item">
				<view class="product-image-container">
					<image class="product-image" :src="productInfo.image"></image>
				</view>
				<view class="product-info">
					<text class="product-title">{{ productInfo.name }}</text>
					<text class="product-spec">商品规格：{{ productInfo.spec }}</text>
					<text class="product-params">参数：{{ productInfo.params }}</text>
					<view class="price-quantity-row">
						<text class="product-price">￥{{ productInfo.price }}</text>
						<text class="product-quantity">X{{ productInfo.quantity }}</text>
					</view>
				</view>
			</view>
			
			<!-- 销售政策标签 -->
			<view class="product-sale-policy">
				<text class="sale-policy-text">{{ productInfo.salePolicy }}</text>
			</view>
		</view>

		<!-- 退款信息 -->
		<view class="refund-info-section">
			<view class="info-row">
				<text class="info-label">退款金额</text>
				<text class="info-value">￥{{ refundInfo.amount }}</text>
			</view>
			<view class="info-row" @click="showRefundTypeSelector">
				<text class="info-label">退单类型</text>
				<view class="info-value-row">
					<text class="info-value">{{ refundInfo.selectedType || '请选择' }}</text>
					<text class="yticon icon-you"></text>
				</view>
			</view>
			<view class="reason-section">
				<text class="reason-label">请填写退还原因</text>
				<textarea 
					class="reason-input" 
					v-model="refundInfo.reason" 
					placeholder="留言"
					maxlength="200"
				></textarea>
				<view class="char-count">
					<text class="count-text">{{ refundInfo.reason.length }}/200</text>
				</view>
			</view>
		</view>

		<!-- 上传区域 -->
		<view class="upload-section">
			<!-- 上传图片 -->
			<view class="upload-group">
				<view class="upload-header">
					<text class="upload-title">上传图片</text>
					<text class="upload-count">{{ imageList.length }}/3</text>
				</view>
				<view class="upload-grid">
					<view 
						v-for="(image, index) in imageList" 
						:key="index" 
						class="upload-item uploaded"
					>
						<image v-if="image.status === 'success'" class="uploaded-image" :src="image.ossUrl" @click="previewImage(index)"></image>
						<image v-else class="uploaded-image" :src="image.localPath"></image>
						<view class="upload-status" :class="image.status">
							<text v-if="image.status === 'pending'">待上传</text>
							<text v-else-if="image.status === 'uploading'">上传中...</text>
							<text v-else-if="image.status === 'success'">已上传</text>
							<text v-else-if="image.status === 'failed'">上传失败</text>
						</view>
						<view class="delete-btn" @click="deleteImage(index)">
							<text class="delete-icon">×</text>
						</view>
					</view>
					<view 
						v-if="imageList.length < 3" 
						class="upload-item add-btn" 
						@click="chooseImage"
					>
						<text class="add-icon">+</text>
						<text class="add-text">添加图片</text>
					</view>
				</view>
			</view>

			<!-- 上传视频 -->
			<view class="upload-group">
				<view class="upload-header">
					<text class="upload-title">上传视频</text>
					<text class="upload-count">{{ videoList.length }}/1</text>
				</view>
				<view class="upload-grid">
					<view 
						v-for="(video, index) in videoList" 
						:key="index" 
						class="upload-item uploaded"
					>
						<video v-if="video.status === 'success'" class="uploaded-video" :src="video.ossUrl" controls></video>
						<video v-else class="uploaded-video" :src="video.localPath" controls></video>
						<view class="upload-status" :class="video.status">
							<text v-if="video.status === 'pending'">待上传</text>
							<text v-else-if="video.status === 'uploading'">上传中...</text>
							<text v-else-if="video.status === 'success'">已上传</text>
							<text v-else-if="video.status === 'failed'">上传失败</text>
						</view>
						<view class="delete-btn" @click="deleteVideo(index)">
							<text class="delete-icon">×</text>
						</view>
					</view>
					<view 
						v-if="videoList.length < 1" 
						class="upload-item add-btn" 
						@click="chooseVideo"
					>
						<text class="add-icon">+</text>
						<text class="add-text">添加视频</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 底部按钮 -->
		<view class="bottom-buttons">
			<view class="btn-cancel" @click="goBack">
				<text class="btn-text">返回</text>
			</view>
			<view class="btn-confirm" @click="submitRefund">
				<text class="btn-text">确定</text>
			</view>
		</view>

		<!-- 退单类型选择弹窗 -->
		<view v-if="showTypeSelector" class="type-selector-overlay" @click="closeRefundTypeSelector">
			<view class="type-selector" @click.stop>
				<view class="popup-header">
					<text class="popup-title">选择退单类型</text>
					<text class="popup-close" @click="closeRefundTypeSelector">×</text>
				</view>
				<view class="type-list">
					<view
						v-for="(type, index) in refundTypes"
						:key="index"
						class="type-item"
						@click="selectRefundType(type)"
					>
						<text class="type-text">{{ type }}</text>
						<text v-if="refundInfo.selectedType === type" class="check-icon">✓</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { orderApi } from '../../api/index.js'
	import ossUpload from '../../utils/ossUpload.js'

	export default {
		components: {
		},
		data() {
			return {
				loading: false,
				orderId: '',
				orderDetail: {},
				productInfo: {
					image: '/assets/CodeBubbyAssets/3072_7216/6.png',
					name: '产品名称',
					spec: '此处是商品规格',
					params: '此处是商品参数',
					price: '4000',
					quantity: '1',
					salePolicy: '单笔订单满10元免运费限2.5公里内'
				},
				refundInfo: {
					amount: '1549',
					selectedType: '',
					reason: ''
				},
				refundTypes: [
					'不想要了',
					'退货退款',
					'退货补货',
					'退款',
					'退货'
				],
				imageList: [], // 存储图片文件信息
				videoList: [], // 存储视频文件信息
				uploadedImageUrls: [], // 存储已上传的图片URL
				uploadedVideoUrls: [],  // 存储已上传的视频URL
				showTypeSelector: false // 控制退单类型选择器显示
			}
		},
		onLoad(options) {
			console.log('退还页面参数:', options);
			if (options.orderId) {
				this.orderId = options.orderId;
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
				this.orderDetail = data;

				// 格式化商品信息
				if (data.specList && data.specList.length > 0) {
					const firstProduct = data.specList[0];
					this.productInfo = {
						image: firstProduct.commodityImage || '/static/temp/default-product.jpg',
						name: firstProduct.commodityName || '商品名称',
						spec: firstProduct.commoditySpec || '默认规格',
						params: firstProduct.goodsParam || '暂无参数',
						price: firstProduct.unitPrice || firstProduct.commodityOriginalPrice || '0',
						quantity: firstProduct.quantity || '1',
						salePolicy: firstProduct.salePolicy || ''
					};
				}

				// 格式化退款信息
				this.refundInfo.amount = data.confirmAmount || data.totalAmount || '0';

				console.log('格式化后的商品信息:', this.productInfo);
				console.log('格式化后的退款信息:', this.refundInfo);
			},

			// 显示退单类型选择器
			showRefundTypeSelector() {
				this.showTypeSelector = true;
			},

			// 关闭退单类型选择器
			closeRefundTypeSelector() {
				this.showTypeSelector = false;
			},

			// 选择退单类型
			selectRefundType(type) {
				this.refundInfo.selectedType = type;
				this.closeRefundTypeSelector();
			},

			// 选择图片
			async chooseImage() {
				try {
					const images = await ossUpload.chooseImages({
						count: 3 - this.imageList.length
					});
					
					// 添加到图片列表
					this.imageList = [...this.imageList, ...images];
					
					// 上传新选择的图片
					for (let image of images) {
						await ossUpload.uploadFile(image, (fileInfo) => {
							// 更新UI状态
							const index = this.imageList.findIndex(img => img.localPath === fileInfo.localPath);
							if (index !== -1) {
								this.$set(this.imageList, index, fileInfo);
							}
							
							// 如果上传成功，保存URL
							if (fileInfo.status === 'success') {
								this.uploadedImageUrls.push(fileInfo.ossUrl);
							}
						});
					}
				} catch (err) {
					console.error('选择或上传图片失败:', err);
					uni.showToast({
						title: '选择或上传图片失败',
						icon: 'none'
					});
				}
			},

			// 预览图片
			previewImage(index) {
				uni.previewImage({
					urls: this.imageList.filter(img => img.status === 'success').map(img => img.ossUrl),
					current: index
				});
			},

			// 删除图片
			deleteImage(index) {
				const image = this.imageList[index];
				if (image.status === 'success') {
					// 从已上传URL列表中移除
					const urlIndex = this.uploadedImageUrls.indexOf(image.ossUrl);
					if (urlIndex !== -1) {
						this.uploadedImageUrls.splice(urlIndex, 1);
					}
				}
				this.imageList.splice(index, 1);
			},

			// 选择视频
			async chooseVideo() {
				try {
					if (this.videoList.length >= 1) {
						uni.showToast({
							title: '最多只能上传一个视频',
							icon: 'none'
						});
						return;
					}
					
					const video = await ossUpload.chooseVideo();
					
					// 添加到视频列表
					this.videoList.push(video);
					
					// 上传视频
					await ossUpload.uploadFile(video, (fileInfo) => {
						// 更新UI状态
						const index = this.videoList.findIndex(v => v.localPath === fileInfo.localPath);
						if (index !== -1) {
							this.$set(this.videoList, index, fileInfo);
						}
						
						// 如果上传成功，保存URL
						if (fileInfo.status === 'success') {
							this.uploadedVideoUrls.push(fileInfo.ossUrl);
						}
					});
				} catch (err) {
					console.error('选择或上传视频失败:', err);
					uni.showToast({
						title: '选择或上传视频失败',
						icon: 'none'
					});
				}
			},

			// 删除视频
			deleteVideo(index) {
				const video = this.videoList[index];
				if (video.status === 'success') {
					// 从已上传URL列表中移除
					const urlIndex = this.uploadedVideoUrls.indexOf(video.ossUrl);
					if (urlIndex !== -1) {
						this.uploadedVideoUrls.splice(urlIndex, 1);
					}
				}
				this.videoList.splice(index, 1);
			},

			// 提交退款申请
			async submitRefund() {
				// 验证必填项
				if (!this.refundInfo.reason.trim()) {
					uni.showToast({
						title: '请填写退还原因',
						icon: 'none'
					});
					return;
				}

				// 检查上传状态
				const allImagesUploaded = this.imageList.every(img => img.status === 'success' || img.status === 'failed');
				const allVideosUploaded = this.videoList.every(video => video.status === 'success' || video.status === 'failed');
				
				if (!allImagesUploaded || !allVideosUploaded) {
					uni.showToast({
						title: '文件正在上传中，请稍候',
						icon: 'none'
					});
					return;
				}

				// 检查是否有上传失败的文件
				const hasFailedUploads = this.imageList.some(img => img.status === 'failed') || 
										this.videoList.some(video => video.status === 'failed');
				
				if (hasFailedUploads) {
					uni.showToast({
						title: '有文件上传失败，请重新上传',
						icon: 'none'
					});
					return;
				}

				try {
					uni.showLoading({ title: '提交中...' });

					// 准备提交数据
					const submitData = {
						id: this.orderId,
						refundCategory: this.refundInfo.selectedType || '其他原因',
						refundPic: this.uploadedImageUrls.join(','), // 多个图片URL用逗号分隔
						refundVideo: this.uploadedVideoUrls.length > 0 ? this.uploadedVideoUrls[0] : '', // 只取第一个视频
						refundRemark: this.refundInfo.reason.trim()
					};

					console.log('提交退款申请数据:', submitData);

					// 调用退款接口
					const result = await orderApi.commitRefund(submitData);
					console.log('退款申请响应:', result);

					if (result && result.head && result.head.respCode === '0000000') {
						uni.hideLoading();
						uni.showToast({
							title: '退款申请已提交',
							icon: 'success'
						});
						
						setTimeout(() => {
							// 跳转到退换tab页并刷新
							uni.redirectTo({
								url: '/pages/order/order?state=3&refresh=true'
							});
						}, 1500);
					} else {
						uni.hideLoading();
						uni.showToast({
							title: result?.head?.respContent || '提交失败，请重试',
							icon: 'none'
						});
					}
				} catch (error) {
					console.error('提交退款申请失败:', error);
					uni.hideLoading();
					uni.showToast({
						title: '网络错误，请重试',
						icon: 'none'
					});
				}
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
		padding-bottom: 120upx;
	}

	// 导航栏
	.header {
		height: 45px;
		background: white;
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 999;
		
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
			
			.header-right {
				display: flex;
				align-items: center;
				gap: 10px;
				
				.icon-more {
					font-size: 32upx;
					color: #333;
				}
				
				.mode-toggle {
					width: 87px;
					height: 32px;
					
					.toggle-bg {
						width: 100%;
						height: 100%;
						background: rgba(255, 255, 255, 0.60);
						border-radius: 25px;
						border: 0.5px solid rgba(150.96, 150.96, 150.96, 0.20);
						position: relative;
						
						.toggle-dot {
							width: 18px;
							height: 18px;
							background: white;
							border-radius: 50%;
							position: absolute;
							top: 50%;
							left: 7px;
							transform: translateY(-50%);
						}
					}
				}
			}
		}
	}

	// 商品信息区域
	.product-section {
		margin: 10px 10px 10px;
		background: white;
		border-radius: 8upx;
		overflow: hidden;
		
		.shop-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 20upx 18upx;
			border-bottom: 1px solid #F3F3F3;
			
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
		}
		
		.product-item {
			display: flex;
			padding: 18upx;
			
			.product-image-container {
				width: 162upx;
				height: 162upx;
				border-radius: 16upx;
				overflow: hidden;
				background: #D9D9D9;
				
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
			
			.product-title {
				font-size: 32upx;
				color: #333333;
				margin-bottom: 12upx;
			}
			
			.product-spec {
				font-size: 24upx;
				color: #999999;
				margin-bottom: 8upx;
			}
			
			.product-params {
				font-size: 24upx;
				color: #999999;
				margin-bottom: 16upx;
			}
			
			.price-quantity-row {
				display: flex;
				align-items: center;
				justify-content: space-between;
				
				.product-price {
					font-size: 30upx;
					color: #FE511D;
				}
				
				.product-quantity {
					font-size: 24upx;
					color: #999999;
				}
			}
		}
		
		.product-sale-policy {
			margin: 0 18upx 18upx;
			padding: 4upx 10upx;
			background: rgba(254, 159, 29, 0.15);
			border-radius: 32upx;
			width: fit-content;

			.sale-policy-text {
				font-size: 20upx;
				color: #FE9F1D;
			}
		}
	}

	// 退款信息区域
	.refund-info-section {
		margin: 20upx 10px;
		background: white;
		border-radius: 8upx;
		overflow: hidden;
		
		.info-row {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 28upx 20upx;
			border-bottom: 1px solid #EFEFEF;
			
			.info-label {
				font-size: 28upx;
				color: #666666;
			}
			
			.info-value {
				font-size: 28upx;
				color: #333333;
			}
			
			.info-value-row {
				display: flex;
				align-items: center;
				
				.info-value {
					margin-right: 8upx;
				}
				
				.icon-you {
					font-size: 24upx;
					color: #999;
				}
			}
		}
		
		.reason-section {
			padding: 20upx;
			
			.reason-label {
				font-size: 28upx;
				color: #666666;
				margin-bottom: 20upx;
				display: block;
			}
			
			.reason-input {
				width: 100%;
				min-height: 94upx;
				font-size: 28upx;
				color: #333333;
				line-height: 1.4;
				
				&::placeholder {
					color: #999999;
				}
			}
			
			.char-count {
				text-align: right;
				margin-top: 10upx;
				
				.count-text {
					font-size: 24upx;
					color: #999999;
				}
			}
		}
	}

	// 上传区域
	.upload-section {
		margin: 0 10px;
		background: white;
		border-radius: 8upx;
		padding: 20upx;
		
		.upload-group {
			margin-bottom: 40upx;
			
			&:last-child {
				margin-bottom: 0;
			}
			
			.upload-header {
				display: flex;
				align-items: center;
				margin-bottom: 20upx;
				
				.upload-title {
					font-size: 32upx;
					color: #333333;
					margin-right: 16upx;
				}
				
				.upload-count {
					font-size: 28upx;
					color: #FA4D0E;
				}
			}
			
			.upload-grid {
				display: flex;
				flex-wrap: wrap;
				gap: 20upx;
				
				.upload-item {
					width: 172upx;
					height: 172upx;
					border-radius: 16upx;
					position: relative;
					
					&.add-btn {
						background: rgba(0, 0, 0, 0.02);
						border: 1px solid rgba(0, 0, 0, 0.12);
						display: flex;
						flex-direction: column;
						align-items: center;
						justify-content: center;
						
						.add-icon {
							font-size: 48upx;
							color: #999999;
							margin-bottom: 8upx;
						}
						
						.add-text {
							font-size: 24upx;
							color: rgba(0, 0, 0, 0.36);
						}
					}
					
					&.uploaded {
						.uploaded-image,
						.uploaded-video {
							width: 100%;
							height: 100%;
							border-radius: 16upx;
							object-fit: cover;
						}
						
						.upload-status {
							position: absolute;
							bottom: 0;
							left: 0;
							right: 0;
							background: rgba(0, 0, 0, 0.5);
							color: white;
							font-size: 20upx;
							text-align: center;
							padding: 4upx 0;
							z-index: 5; /* 添加z-index确保状态显示在上层 */
							
							&.pending {
								background: rgba(128, 128, 128, 0.7);
							}
							
							&.uploading {
								background: rgba(0, 122, 255, 0.7);
							}
							
							&.success {
								background: rgba(40, 197, 40, 0.7);
							}
							
							&.failed {
								background: rgba(255, 59, 48, 0.7);
							}
						}
						
						.delete-btn {
							position: absolute;
							top: -8upx;
							right: -8upx;
							width: 32upx;
							height: 32upx;
							background: #FF4444;
							border-radius: 50%;
							display: flex;
							align-items: center;
							justify-content: center;
							z-index: 10; /* 添加z-index确保按钮在最上层 */
							
							.delete-icon {
								font-size: 24upx;
								color: white;
								font-weight: bold;
							}
						}
					}
				}
			}
		}
	}

	// 底部按钮
	.bottom-buttons {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		display: flex;
		padding: 20upx;
		background: white;
		gap: 20upx;
		
		.btn-cancel,
		.btn-confirm {
			flex: 1;
			height: 80upx;
			border-radius: 16upx;
			display: flex;
			align-items: center;
			justify-content: center;
			
			.btn-text {
				font-size: 28upx;
			}
		}
		
		.btn-cancel {
			background: white;
			border: 1px solid #C4C4C4;
			
			.btn-text {
				color: #333333;
			}
		}
		
		.btn-confirm {
			background: #FA4D0E;
			
			.btn-text {
				color: white;
			}
		}
	}

	// 退单类型弹窗
	.refund-type-popup {
		background: white;
		border-radius: 20upx 20upx 0 0;
		
		.popup-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 30upx 40upx;
			border-bottom: 1px solid #EFEFEF;
			
			.popup-title {
				font-size: 32upx;
				color: #333333;
				font-weight: 500;
			}
			
			.popup-close {
				font-size: 48upx;
				color: #999999;
			}
		}
		
		.type-list {
			padding: 20upx 0;
			
			.type-item {
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 30upx 40upx;
				
				&:active {
					background: #F5F5F5;
				}
				
				.type-text {
					font-size: 30upx;
					color: #333333;
				}
				
				.icon-check {
					font-size: 32upx;
					color: #FA4D0E;
				}
			}
		}
	}

	/* 退单类型选择器样式 */
	.type-selector-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		z-index: 1000;
		display: flex;
		align-items: flex-end;
		justify-content: center;
	}

	.type-selector {
		width: 100%;
		background: white;
		border-radius: 20upx 20upx 0 0;
		padding-bottom: env(safe-area-inset-bottom);
		max-height: 80vh;
		animation: slideUp 0.3s ease-out;

		.popup-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 30upx 40upx;
			border-bottom: 1px solid #EFEFEF;

			.popup-title {
				font-size: 32upx;
				color: #333;
				font-weight: 500;
			}

			.popup-close {
				font-size: 50upx;
				color: #999;
				font-weight: normal;
				line-height: 1;
			}
		}

		.type-list {
			max-height: 60vh;
			overflow-y: auto;

			.type-item {
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 30upx 40upx;
				border-bottom: 1px solid #F5F5F5;

				&:last-child {
					border-bottom: none;
				}

				.type-text {
					font-size: 28upx;
					color: #333;
				}

				.check-icon {
					font-size: 32upx;
					color: #FA4D0E;
					font-weight: bold;
				}
			}

			.type-item:active {
				background: #F5F5F5;
			}
		}
	}

	@keyframes slideUp {
		from {
			transform: translateY(100%);
		}
		to {
			transform: translateY(0);
		}
	}
</style>