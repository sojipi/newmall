<template>
	<view class="delete-account-container">
		<!-- 导航栏 -->
		<view class="nav-bar">
			<view class="nav-left" @click="goBack">
				<image class="back-icon" src="/static/icons/24.svg"></image>
			</view>
			<text class="nav-title">注销账号</text>
			<view class="nav-right"></view>
		</view>

		<!-- 内容区域 -->
		<view class="content-wrapper">
			<!-- 提示内容 -->
			<view class="notice-section">
				<text class="notice-title">为保证你的账号安全，请你仔细阅读以下内容后再进行操作注销账号</text>

				<text class="important-label">重要提示：</text>

				<text class="notice-text">为防止误操作，请再次确认是否注销帐号并确认注销后的影响。在此善意提醒，注销帐号为不可恢复的操作，建议在最终确定注销前自行备份本帐号相关的所有信息，并请再次确认与帐号相关的所有服务均已进行妥善处理。注销帐号后将无法再使用本帐号或找回本帐号商品购买信息，金币资产等任何内容或信息。(即使你使用相同的手机号码再次注册并使用平台)注销成功后，您将放弃以下资产或权益，且无法恢复:</text>

				<text class="notice-item">A、个人身份信息、账户信息、会员权益、认证信息、团队数量将被清空。</text>

				<text class="notice-item">B、购买的商品、夺宝等数据内容记录将被删除。</text>

				<text class="notice-item">C、账户内虚拟货币、交易信息将作废及删除，请确认帐号内无任何资产和虚拟权益。</text>
			</view>

			<!-- 协议勾选 -->
			<view class="agreement-section" @click="toggleAgreement">
				<view :class="['checkbox', agreed ? 'checked' : '']">
					<image v-if="agreed" class="check-icon" src="/static/icons/check.png"></image>
				</view>
				<text class="agreement-text">
					我已同意并阅读
					<text class="link-text" @click.stop="viewAgreement('privacy')">《隐私政策》</text>
					<text class="link-text" @click.stop="viewAgreement('user')">《用户协议》</text>
					进行注销账号
				</text>
			</view>

			<!-- 按钮区域 -->
			<view class="button-section">
				<view class="cancel-btn" @click="goBack">
					<text class="cancel-btn-text">放弃</text>
				</view>
				<view :class="['confirm-btn', agreed ? 'active' : 'disabled']" @click="confirmDelete">
					<text class="confirm-btn-text">确定注销</text>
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
			agreed: false
		}
	},
	computed: {
		...mapState(['userInfo'])
	},
	methods: {
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},

		// 切换协议勾选
		toggleAgreement() {
			this.agreed = !this.agreed
		},

		// 查看协议
		viewAgreement(type) {
			if (type === 'privacy') {
				uni.navigateTo({
					url: '/pages/policy/privacy'
				})
			} else if (type === 'user') {
				uni.navigateTo({
					url: '/pages/policy/userAgreement'
				})
			}
		},

		// 确定注销
		confirmDelete() {
			if (!this.agreed) {
				uni.showToast({
					title: '请先阅读并同意协议',
					icon: 'none'
				})
				return
			}

			// 二次确认弹窗
			uni.showModal({
				title: '确认注销',
				content: '注销账号后将无法恢复，确定要继续吗？',
				confirmText: '确定注销',
				cancelText: '我再想想',
				confirmColor: '#DF0E1F',
				success: (res) => {
					if (res.confirm) {
						this.performDelete()
					}
				}
			})
		},

		// 执行注销操作
		async performDelete() {
			try {
				// 显示加载提示
				uni.showLoading({
					title: '注销中...',
					mask: true
				})

				// 获取用户ID
				const userId = this.userInfo?.id || this.userInfo?.userId || uni.getStorageSync('userId')

				if (!userId) {
					uni.hideLoading()
					uni.showToast({
						title: '获取用户信息失败',
						icon: 'none'
					})
					return
				}

				// 调用注销接口
				const result = await this.$http.user.deleteUser({
					userId: userId
				})

				uni.hideLoading()

				// 检查响应
				if (result && result.head && result.head.respCode === '0000000') {
					// 注销成功
					uni.showToast({
						title: '账号注销成功',
						icon: 'success',
						duration: 2000
					})

					// 延迟后清理数据并跳转到登录页
					setTimeout(() => {
						this.clearUserData()
					}, 2000)
				} else {
					// 注销失败
					uni.showToast({
						title: result?.head?.respMsg || '注销失败，请稍后重试',
						icon: 'none'
					})
				}
			} catch (error) {
				uni.hideLoading()
				console.error('注销账号失败:', error)
				uni.showToast({
					title: '注销失败，请稍后重试',
					icon: 'none'
				})
			}
		},

		// 清理用户数据
		clearUserData() {
			try {
				// 1. 清理Vuex状态
				this.$store.commit('logout')

				// 2. 清理所有本地存储的数据
				uni.removeStorageSync('access_token')
				uni.removeStorageSync('userId')
				uni.removeStorageSync('userInfo')
				uni.removeStorageSync('userAddresses')
				uni.removeStorageSync('cartItems')

				// 3. 清理HTTP客户端中的token
				if (this.$http && this.$http.httpClient && this.$http.httpClient.setAccessToken) {
					this.$http.httpClient.setAccessToken('')
				}

				// 4. 跳转到登录页
				uni.reLaunch({
					url: '/pages/login/login'
				})
			} catch (error) {
				console.error('清理用户数据失败:', error)
			}
		}
	}
}
</script>

<style lang="scss">
page {
	background: #FFFFFF;
}

.delete-account-container {
	width: 750upx;
	min-height: 100vh;
	background: #FFFFFF;
}

/* 导航栏 */
.nav-bar {
	height: 88upx;
	background: #FFFFFF;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 20upx;
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 100;
	box-shadow: 0 2upx 8upx rgba(0, 0, 0, 0.05);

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

	.nav-title {
		flex: 1;
		text-align: center;
		font-size: 36upx;
		color: #333333;
		font-weight: 400;
	}

	.nav-right {
		width: 60upx;
	}
}

/* 内容区域 */
.content-wrapper {
	margin-top: 88upx;
	padding: 20upx 28upx;
}

/* 提示内容区域 */
.notice-section {
	display: flex;
	flex-direction: column;
	gap: 16upx;

	.notice-title {
		font-size: 32upx;
		color: rgba(0, 0, 0, 0.86);
		line-height: 1.5;
		font-family: 'PingFang SC';
		font-weight: 400;
		margin-bottom: 16upx;
	}

	.important-label {
		font-size: 28upx;
		color: #DF0E1F;
		opacity: 0.64;
		font-family: 'PingFang SC';
		font-weight: 400;
	}

	.notice-text {
		font-size: 28upx;
		color: #000000;
		opacity: 0.64;
		line-height: 1.6;
		font-family: 'PingFang SC';
		font-weight: 400;
		margin-bottom: 8upx;
	}

	.notice-item {
		font-size: 28upx;
		color: #000000;
		line-height: 1.6;
		font-family: 'PingFang SC';
		font-weight: 400;
	}
}

/* 协议勾选区域 */
.agreement-section {
	display: flex;
	align-items: flex-start;
	margin-top: 60upx;
	padding: 0 8upx;

	.checkbox {
		width: 32upx;
		height: 32upx;
		border: 2upx solid #CCCCCC;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 12upx;
		flex-shrink: 0;
		margin-top: 4upx;

		&.checked {
			border-color: #FA4D0E;
			background: #FA4D0E;
		}

		.check-icon {
			width: 20upx;
			height: 20upx;
		}
	}

	.agreement-text {
		flex: 1;
		font-size: 24upx;
		color: #333333;
		line-height: 1.6;
		font-family: 'PingFang SC';
		font-weight: 400;

		.link-text {
			color: #FA4D0E;
		}
	}
}

/* 按钮区域 */
.button-section {
	margin-top: 100upx;
	display: flex;
	flex-direction: column;
	gap: 24upx;

	.cancel-btn {
		width: 670upx;
		height: 100upx;
		background: #DF0E1F;
		border-radius: 12upx;
		display: flex;
		align-items: center;
		justify-content: center;

		.cancel-btn-text {
			font-size: 30upx;
			color: #FFFFFF;
			font-weight: 400;
			font-family: 'PingFang SC';
		}
	}

	.confirm-btn {
		width: 670upx;
		height: 100upx;
		background: #FFFFFF;
		border-radius: 12upx;
		border: 1upx solid #EFEFEF;
		display: flex;
		align-items: center;
		justify-content: center;

		&.disabled {
			.confirm-btn-text {
				color: #999999;
			}
		}

		&.active {
			.confirm-btn-text {
				color: #333333;
			}
		}

		.confirm-btn-text {
			font-size: 30upx;
			font-weight: 400;
			font-family: 'PingFang SC';
		}
	}
}
</style>
