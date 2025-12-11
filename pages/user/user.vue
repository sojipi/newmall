<template>
	
	<view class="user-container">
		<!-- 返回按钮 -->
		<!-- <view class="back-button" @click="goBack">
			<image class="back-icon" src="/static/icons/24.svg"></image>
		</view> -->

		<!-- 背景装饰 -->
		<view class="background-decoration">
			<view class="blur-circle blur-circle-1"></view>
			<view class="blur-circle blur-circle-2"></view>
		</view>

		<!-- 用户信息区域 -->
		<view class="user-info-section">
			<image class="user-avatar" :src="userInfo.portrait || '/static/icons/default-avatar.png'"></image>
			<view class="user-details">
				<text v-if="displayName !== '授权登录'" class="user-name">{{ displayName }}</text>
				<text v-else class="user-name login-text" @click="navTo('/pages/login/login')">{{ displayName }}</text>
				<text class="user-phone" v-if="displayPhone">{{ displayPhone }}</text>
			</view>
			<view class="settings-btn" @click="navTo('/pages/set/set')">
				<image src="/static/icons/settings.png" class="settings-icon"></image>
				<text class="settings-text">设置</text>
			</view>
		</view>

		<!-- 我的采购区域 -->
		<view class="purchase-section">
			<text class="section-title">我的采购</text>
			<view class="purchase-items">
				<view class="purchase-item" @click="navTo('/pages/order/order?state=0')">
					<view class="item-icon-wrapper">
						<image src="/static/icons/uncompleted.png" class="item-icon"></image>
					</view>
					<text class="item-label">未完成</text>
				</view>
				<view class="purchase-item" @click="navTo('/pages/order/order?state=1')">
					<view class="item-icon-wrapper">
						<image src="/static/icons/in-progress.png" class="item-icon"></image>
					</view>
					<text class="item-label">进行中</text>
				</view>
				<view class="purchase-item" @click="navTo('/pages/order/order?state=2')">
					<view class="item-icon-wrapper">
						<image src="/static/icons/completed.png" class="item-icon"></image>
						
					</view>
					<text class="item-label">已完成</text>
				</view>
				<view class="purchase-item" @click="navTo('/pages/order/order?state=4')">
					<view class="item-icon-wrapper">
						<image src="/static/icons/refund.png" class="item-icon"></image>
					</view>
					<text class="item-label">退换</text>
				</view>
			</view>
		</view>

		<!-- 功能列表区域 -->
		<view class="function-list">
			<view class="function-item" @click="navTo('/pages/address/address')">
				<image src="/static/icons/address.png" class="function-icon"></image>
				<text class="function-text">收货地址</text>
				<image src="/static/icons/chevron-right.png" class="arrow-icon"></image>
			</view>
			<view class="function-item" @click="navTo('/pages/about/about')">
				<image src="/static/icons/about.png" class="function-icon"></image>
				<text class="function-text">关于卖达客</text>
				<image src="/static/icons/chevron-right.png" class="arrow-icon"></image>
			</view>
			<view class="function-item" @click="navTo('/pages/terms/terms')">
				<image src="/static/icons/terms.png" class="function-icon"></image>
				<text class="function-text">使用须知</text>
				<image src="/static/icons/chevron-right.png" class="arrow-icon"></image>
			</view>
			<view class="function-item" @click="showOpenStoreDialog">
				<image src="/static/icons/shop.png" class="function-icon"></image>
				<text class="function-text">开店</text>
				<image src="/static/icons/chevron-right.png" class="arrow-icon"></image>
			</view>
		</view>

		<!-- 底部指示器 -->
		<view class="bottom-indicator">
			<view class="indicator-bar"></view>
		</view>

		<!-- 开店提示弹窗 -->
		<view v-if="showOpenStoreModal" class="modal-overlay" @click="closeOpenStoreModal">
			<view class="modal-content" @click.stop>
				<view class="modal-body">
					<text class="modal-text">在您手机的应用市场下载卖达客App操作开店</text>
				</view>
				<view class="modal-footer">
					<view class="modal-btn" @click="closeOpenStoreModal">
						<text class="modal-btn-text">知道了</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>  
<script>
	import { mapState } from 'vuex';

	export default {
		data() {
			return {
				showOpenStoreModal: false
			}
		},
		onLoad() {
			
		},
		computed: {
			...mapState(['hasLogin', 'userInfo']),
			// 登录后展示的用户名（优先昵称，其次姓名/账号）
			displayName() {
				const userType = uni.getStorageSync('userType')
				if (String(userType) === '2') {
					return '授权登录'
				}
				const u = this.userInfo || {}
				return u.nickname || u.userName || u.username || u.name || u.account || '未登录'
			},
			// 登录后展示的手机号（自动打码）
			displayPhone() {
				const userType = uni.getStorageSync('userType')
				// 如果未登录，不显示手机号
				if (String(userType) === '2') {
					return ''
				}
				const u = this.userInfo || {}
				const phone = u.telephone || u.phone || u.mobile || u.account || ''
				if (typeof phone === 'string' && /^1\d{10}$/.test(phone)) {
					return phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
				}
				return phone || ''
			}
		},
		methods: {
			// 返回上一页
			goBack() {
				uni.navigateBack();
			},
			// 统一跳转接口,拦截未登录路由
			navTo(url) {
				
				uni.navigateTo({
					url
				})
			},
			// 显示开店弹窗
			showOpenStoreDialog() {
				this.showOpenStoreModal = true
			},
			// 关闭开店弹窗
			closeOpenStoreModal() {
				this.showOpenStoreModal = false
			}
		}
	}  
</script>  
<style lang='scss'>
	page {
		background: #F5F5F5;
	}

	.user-container {
		width: 750upx;
		min-height: 100vh;
		background: #f5f5f5;
		position: relative;
		overflow: hidden;
		padding-bottom: 40upx;
	}

	.back-button {
		position: fixed;
		top: 20upx;
		left: 20upx;
		z-index: 10;
		width: 40upx;
		height: 40upx;
		
		.back-icon {
			width: 100%;
			height: 100%;
		}
	}

	/* 顶部状态栏 */
	.status-bar {
		height: 88upx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 42upx;
		position: relative;
		z-index: 10;

		.time {
			font-size: 28upx;
			color: rgba(0, 0, 0, 0.85);
			font-family: 'SF Pro Text';
			font-weight: 600;
		}

		.status-icons {
			display: flex;
			align-items: center;

			.status-icon {
				width: 40upx;
				height: 40upx;
				margin-left: 8upx;
			}
		}
	}

	/* 导航栏 */
	.nav-bar {
		height: 90upx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 20upx;
		position: relative;
		z-index: 10;

		.nav-left {
			width: 60upx;
			height: 60upx;
			display: flex;
			align-items: center;
			justify-content: center;

			.back-icon {
				width: 40upx;
				height: 40upx;
			}
		}

		.nav-right {
			display: flex;
			align-items: center;
			background: rgba(255, 255, 255, 0.60);
			border-radius: 50upx;
			border: 1upx solid rgba(150, 150, 150, 0.20);
			padding: 14upx 26upx;
			height: 64upx;

			.nav-icon {
				width: 36upx;
				height: 36upx;
				margin-left: 26upx;

				&:first-child {
					margin-left: 0;
				}
			}
		}
	}

	/* 背景装饰 */
	.background-decoration {
		position: absolute;
		top: -122upx;
		left: -174upx;
		width: 1120upx;
		height: 512upx;
		z-index: 1;

		.blur-circle {
			position: absolute;
			opacity: 0.5;
			background: #FA4D0E;
			border-radius: 50%;
			filter: blur(200upx);
		}

		.blur-circle-1 {
			width: 220upx;
			height: 368upx;
			left: 241upx;
			top: 0upx;
			transform: rotate(41deg);
		}

		.blur-circle-2 {
			width: 220upx;
			height: 464upx;
			left: 704upx;
			top: 106upx;
			transform: rotate(-29deg);
		}
	}

	/* 用户信息区域 */
	.user-info-section {
		display: flex;
		align-items: center;
		padding: 0 20upx;
		margin-top: 100upx;
		position: relative;
		z-index: 5;

		.user-avatar {
			width: 120upx;
			height: 120upx;
			border-radius: 50%;
			margin-right: 40upx;
		}

		.user-details {
			flex: 1;

			.user-name {
				font-size: 32upx;
				color: #333333;
				font-family: 'PingFang SC';
				font-weight: 400;
				display: block;
				margin-bottom: 12upx;
			}
			


			.user-phone {
				font-size: 28upx;
				color: #333333;
				font-family: 'PingFang SC';
				font-weight: 400;
				display: block;
			}
		}

		.settings-btn {
			display: flex;
			flex-direction: column;
			align-items: center;
			margin-right: 20upx;

			.settings-icon {
				width: 40upx;
				height: 40upx;
				margin-bottom: 8upx;
			}

			.settings-text {
				font-size: 28upx;
				color: #333333;
				font-family: 'PingFang SC';
				font-weight: 400;
			}
		}
	}

	/* 我的采购区域 */
	.purchase-section {
		background: white;
		border-radius: 16upx;
		margin: 40upx 20upx 0;
		padding: 20upx;
		position: relative;
		z-index: 5;

		.section-title {
			font-size: 28upx;
			color: #333333;
			font-family: 'PingFang SC';
			font-weight: 400;
			margin-bottom: 32upx;
		}

		.purchase-items {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-left: 40upx;
			margin-right: 40upx;
			margin-top: 40upx;

			.purchase-item {
				display: flex;
				flex-direction: column;
				align-items: center;
				position: relative;

				.item-icon-wrapper {
					position: relative;
					margin-bottom: 16upx;

					.item-icon {
						width: 60upx;
						height: 60upx;
					}

					.badge {
						position: absolute;
						top: -8upx;
						right: -8upx;
						width: 30upx;
						height: 30upx;
						background: #FA4D0E;
						border-radius: 50%;
						display: flex;
						align-items: center;
						justify-content: center;

						.badge-text {
							font-size: 20upx;
							color: white;
							font-family: 'Alibaba PuHuiTi';
							font-weight: 400;
						}
					}
				}

				.item-label {
					font-size: 24upx;
					color: #333333;
					font-family: 'PingFang SC';
					font-weight: 400;
				}
			}
		}
	}

	/* 功能列表区域 */
	.function-list {
		background: white;
		border-radius: 16upx;
		margin: 40upx 20upx 0;
		position: relative;
		z-index: 5;

		.function-item {
			display: flex;
			align-items: center;
			padding: 36upx 20upx;
			border-bottom: 1upx solid #EFEFEF;

			&:last-child {
				border-bottom: none;
			}

			.function-icon {
				width: 32upx;
				height: 32upx;
				margin-right: 28upx;
			}

			.function-text {
				flex: 1;
				font-size: 28upx;
				color: #333333;
				font-family: 'PingFang SC';
				font-weight: 400;
			}

			.arrow-icon {
				width: 24upx;
				height: 24upx;
			}
		}
	}

	/* 底部指示器 */
	.bottom-indicator {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		height: 68upx;
		display: flex;
		align-items: center;
		justify-content: center;

		.indicator-bar {
			width: 268upx;
			height: 10upx;
			background: rgba(0, 0, 0, 0.85);
			border-radius: 5upx;
		}
	}

	/* 开店弹窗样式 */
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
		z-index: 1000;
	}

	.modal-content {
		width: 600upx;
		background: #FFFFFF;
		border-radius: 24upx;
		overflow: hidden;
	}

	.modal-body {
		padding: 80upx 60upx 60upx;
		text-align: center;

		.modal-text {
			font-size: 32upx;
			color: #333333;
			line-height: 1.6;
			font-family: 'PingFang SC';
			font-weight: 400;
		}
	}

	.modal-footer {
		padding: 0 40upx 40upx;

		.modal-btn {
			width: 100%;
			height: 88upx;
			background: #FA4D0E;
			border-radius: 12upx;
			display: flex;
			align-items: center;
			justify-content: center;

			.modal-btn-text {
				font-size: 32upx;
				color: #FFFFFF;
				font-weight: 500;
				font-family: 'PingFang SC';
			}
		}
	}
</style>
