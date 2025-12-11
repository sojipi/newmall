<template>
	<view class="phone-login-container">
		<!-- 登录表单 -->
		<view class="login-form">
			<!-- Logo区域 -->
			<view class="logo-section">
				<view class="logo-text">手机号登录</view>
				<text class="welcome-text">输入手机号验证码登录/注册</text>
			</view>

			<!-- 输入区域 -->
			<view class="input-section">
				<!-- 手机号输入 -->
				<view class="input-group">
					<view class="input-icon">📱</view>
					<input
						type="number"
						v-model="loginForm.phone"
						placeholder="请输入手机号"
						class="input-field"
						maxlength="11"
						@input="validatePhone"
					/>
				</view>
				<view class="input-error" v-if="phoneError">{{ phoneError }}</view>

				<!-- 验证码输入 -->
				<view class="input-group">
					<view class="input-icon">🔒</view>
					<input
						type="number"
						v-model="loginForm.code"
						placeholder="请输入验证码"
						class="input-field"
						maxlength="6"
					/>
					<button
						class="code-btn"
						:disabled="!canGetCode || countdown > 0"
						@click="getVerificationCode"
					>
						{{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
					</button>
				</view>
			</view>

			<!-- 登录按钮 -->
			<view class="login-actions">
				<button
					class="login-btn"
					:class="{ disabled: !canLogin }"
					:loading="loading"
					@click="handleLogin"
					:disabled="!canLogin || loading"
				>
					{{ loading ? '登录中...' : '登录/注册' }}
				</button>
			</view>

			<!-- 返回链接 -->
			<view class="back-link" @click="goBack">
				<text>返回账号密码登录</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			loading: false,
			countdown: 0,
			timer: null,
			loginForm: {
				phone: '',
				code: ''
			},
			phoneError: '',
			redirectUrl: '' // 登录成功后跳转的页面
		}
	},

	onLoad(options) {
		// 获取来源页面URL
		if (options.redirect) {
			this.redirectUrl = decodeURIComponent(options.redirect)
		}
		console.log('手机号登录页面接收到的跳转地址:', this.redirectUrl)
	},

	computed: {
		canGetCode() {
			return this.loginForm.phone.length === 11 && !this.phoneError
		},

		canLogin() {
			return this.loginForm.phone.length === 11 &&
				   this.loginForm.code.length === 6 &&
				   !this.phoneError
		}
	},

	beforeDestroy() {
		// 清除定时器
		if (this.timer) {
			clearInterval(this.timer)
		}
	},

	methods: {
		validatePhone() {
			const phone = this.loginForm.phone
			if (!phone) {
				this.phoneError = ''
				return
			}

			if (!/^1[3-9]\d{9}$/.test(phone)) {
				this.phoneError = '请输入正确的手机号'
			} else {
				this.phoneError = ''
			}
		},

		// 获取验证码
		async getVerificationCode() {
			if (!this.canGetCode || this.countdown > 0) return

			try {
				// 调用获取验证码接口
				const result = await this.$http.user.getTelCode({
					telephone: this.loginForm.phone,
					type:6
				})

				console.log('获取验证码响应:', result)

				if (result && result.head && result.head.respCode === '0000000') {
					this.$utils.showToast('验证码已发送', 1500, false, 'success')

					// 开始倒计时
					this.countdown = 60
					this.timer = setInterval(() => {
						this.countdown--
						if (this.countdown <= 0) {
							clearInterval(this.timer)
							this.timer = null
						}
					}, 1000)
				} else {
					const errorMsg = (result && result.head && result.head.respContent) || '获取验证码失败'
					this.$utils.showToast(errorMsg)
				}
			} catch (error) {
				console.error('获取验证码失败:', error)
				this.$utils.showToast('获取验证码失败，请稍后重试')
			}
		},

		// 登录
		async handleLogin() {
			if (!this.canLogin || this.loading) return

			this.loading = true

			try {
				// 调用验证码登录接口
				const result = await this.$http.user.codeLogin({
					phone: this.loginForm.phone,
					code: this.loginForm.code
				})

				console.log('验证码登录响应:', result)

				// 处理登录成功
				if (result && result.head && result.head.respCode === '0000000') {
					// 保存Access Token
					if (result.body && result.body.access_token) {
						this.$http.httpClient.setAccessToken(result.body.access_token)
						console.log('验证码登录 Access Token已保存:', result.body.access_token)
					}

					// 保存用户信息和userId
					if (result.body) {
						console.log('验证码登录返回的body数据:', result.body)
						this.$utils.storage.setSync('userInfo', result.body)

						// 尝试多种可能的userId字段名
						const userId = result.body.userId || result.body.id || result.body.user_id || result.body.memberId
						if (userId) {
							this.$utils.storage.setSync('userId', userId)
							console.log('userId已保存:', userId)
						} else {
							console.warn('登录响应中未找到userId字段，完整body:', result.body)
						}
					}

					this.$utils.showToast('登录成功', 1500, false, 'success')

					// 登录成功后获取 openid
					// await this.fetchOpenIdAfterLogin()

					// 延迟跳转
					setTimeout(() => {
						this.handleLoginSuccess()
					}, 1500)
				} else {
					const errorMsg = (result && result.head && result.head.respContent) || '登录失败'
					this.$utils.showToast(errorMsg)
				}
			} catch (error) {
				console.error('登录失败:', error)
				this.$utils.showToast('登录失败，请稍后重试')
			} finally {
				this.loading = false
			}
		},

		// 返回
		goBack() {
			uni.navigateBack()
		},

		// 登录成功后获取openid
		async fetchOpenIdAfterLogin() {
			try {
				// #ifdef MP-WEIXIN
				// 调用 wx.login 获取 code
				const loginRes = await wx.login()
				console.log('wx.login 获取的 code:', loginRes.code)

				if (loginRes.code) {
					// 调用接口获取 openid
					const response = await this.$http.mini_pc.getOpenId({
						code: loginRes.code
					})
					console.log('获取 openid 响应:', response)

					if (response && response.head && response.head.respCode === '0000000') {
						// 保存 openid（直接使用 body 字段）
						if (response.body) {
							this.$utils.storage.setSync('openid', response.body)
							console.log('openid 已保存:', response.body)
						}
					} else {
						console.warn('获取 openid 失败:', response?.head?.respContent || '未知错误')
					}
				}
				// #endif
			} catch (error) {
				console.error('获取 openid 失败:', error)
			}
		},

		// 登录成功后的跳转处理
		handleLoginSuccess() {
			if (this.redirectUrl) {
				// 如果有重定向地址，返回之前的页面
				console.log('登录成功，跳转到:', this.redirectUrl)

				// 判断是否是tabBar页面
				const tabBarPages = ['/pages/index/index', '/pages/cart/cart', '/pages/user/user']
				const isTabBar = tabBarPages.some(page => this.redirectUrl.includes(page))

				if (isTabBar) {
					// tabBar页面使用switchTab
					uni.switchTab({
						url: this.redirectUrl
					})
				} else {
					// 非tabBar页面使用redirectTo
					uni.redirectTo({
						url: this.redirectUrl,
						fail: () => {
							// 如果跳转失败，返回上一页
							uni.navigateBack({
								delta: 2, // 返回2层（跳过当前登录页面）
								fail: () => {
									// 如果没有上一页，跳转到首页
									uni.switchTab({
										url: '/pages/index/index'
									})
								}
							})
						}
					})
				}
			} else {
				// 没有重定向地址，返回上一页或首页
				const pages = getCurrentPages()
				if (pages.length > 2) {
					// 有上一页，返回2层（跳过当前登录页面和账号密码登录页面）
					uni.navigateBack({
						delta: 2
					})
				} else {
					// 没有上一页，跳转到首页
					uni.switchTab({
						url: '/pages/index/index'
					})
				}
			}
		}
	}
}
</script>

<style lang="scss" scoped>
.phone-login-container {
	min-height: 100vh;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 40rpx;
}

.login-form {
	width: 100%;
	max-width: 600rpx;
	background: rgba(255, 255, 255, 0.95);
	border-radius: 30rpx;
	padding: 60rpx 50rpx;
	box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.1);
}

.logo-section {
	text-align: center;
	margin-bottom: 60rpx;

	.logo-text {
		font-size: 48rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 16rpx;
	}

	.welcome-text {
		font-size: 28rpx;
		color: #666;
	}
}

.input-section {
	margin-bottom: 50rpx;
}

.input-group {
	position: relative;
	margin-bottom: 30rpx;
	background: #f8f9fa;
	border-radius: 50rpx;
	display: flex;
	align-items: center;
	padding: 0 30rpx;
	height: 100rpx;
	border: 2rpx solid transparent;

	&:focus-within {
		border-color: #667eea;
		background: #fff;
	}

	.input-icon {
		margin-right: 20rpx;
		font-size: 32rpx;
	}

	.input-field {
		flex: 1;
		font-size: 32rpx;
		color: #333;
		background: transparent;
		border: none;
	}

	.code-btn {
		margin-left: 20rpx;
		padding: 0 30rpx;
		height: 60rpx;
		line-height: 60rpx;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: #fff;
		font-size: 24rpx;
		border-radius: 30rpx;
		border: none;
		white-space: nowrap;

		&:disabled {
			background: #ccc;
		}

		&::after {
			border: none;
		}
	}
}

.input-error {
	color: #ff4757;
	font-size: 24rpx;
	margin-top: -20rpx;
	margin-bottom: 20rpx;
	margin-left: 30rpx;
}

.login-btn {
	width: 100%;
	height: 100rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: #fff;
	font-size: 36rpx;
	font-weight: bold;
	border-radius: 50rpx;
	border: none;

	&.disabled {
		background: #ccc;
	}

	&::after {
		border: none;
	}
}

.back-link {
	margin-top: 30rpx;
	text-align: center;
	padding: 20rpx;

	text {
		color: #667eea;
		font-size: 28rpx;
		text-decoration: underline;
	}
}
</style>
