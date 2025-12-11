<template>
	<view class="login-container">
		<!-- 返回按钮 -->
		<view class="back-button" @click="handleBack">
			<text class="back-icon">←</text>
		</view>

		<!-- 登录表单 -->
		<view class="login-form">
			<!-- Logo区域 -->
			<view class="logo-section">
				<view class="logo-text">MDK商城</view>
				<text class="welcome-text">欢迎登录</text>
			</view>
			
			<!-- 输入区域 -->
			<!-- <view class="input-section">
				<view class="input-group">
					<view class="input-icon">📱</view>
					<input 
						type="number"
						v-model="loginForm.account"
						placeholder="请输入手机号"
						class="input-field"
						maxlength="11"
						@input="validatePhone"
					/>
				</view>
				<view class="input-error" v-if="phoneError">{{ phoneError }}</view>
				
				<view class="input-group">
					<view class="input-icon">🔒</view>
					<input 
						:type="showPassword ? 'text' : 'password'"
						v-model="loginForm.password"
						placeholder="请输入密码"
						class="input-field"
						@input="validatePassword"
					/>
					<view class="password-toggle" @click="togglePassword">
						{{ showPassword ? '👁️' : '🙈' }}
					</view>
				</view>
				<view class="input-error" v-if="passwordError">{{ passwordError }}</view>
			</view> -->
			
			<!-- 登录按钮 -->
			<!-- <view class="login-actions">
				<button
					class="login-btn"
					:class="{ disabled: !canLogin }"
					:loading="loading"
					@click="handleLogin"
					:disabled="!canLogin || loading"
				>
					{{ loading ? '登录中...' : '登录' }}
				</button>
			</view> -->

			<!-- 分割线 -->
			<!-- <view class="divider">
				<view class="divider-line"></view>
				<text class="divider-text">或</text>
				<view class="divider-line"></view>
			</view> -->

			<!-- 微信登录按钮 -->
			<view class="wechat-login-section">
				<!-- #ifdef MP-WEIXIN -->
				<button
					class="wechat-login-btn"
					open-type="getPhoneNumber"
					@getphonenumber="handleGetPhoneNumber"
					:loading="wechatLoading"
					:disabled="wechatLoading"
				>
					{{ wechatLoading ? '手机号快捷登录中...' : '手机号快捷登录' }}
				</button>
				<!-- #endif -->

				<!-- #ifndef MP-WEIXIN -->
				<button
					class="wechat-login-btn disabled-btn"
					disabled
				>
					<view class="wechat-icon">💬</view>
					仅支持微信小程序
				</button>
				<!-- #endif -->

				<!-- 手机号登录/注册链接 -->
				<view class="phone-login-link" @click="goToPhoneLogin">
					<text>手机号登录/注册</text>
				</view>
			</view>

			<!-- 测试区域 -->
			<!-- <view class="test-section">
				<view class="test-title">测试功能</view>
				<view class="test-buttons">
					<button class="test-btn" @click="fillTestData">填充测试数据</button>
					<button class="test-btn" @click="testEncryption">测试加密</button>
				</view>
				<view class="test-result" v-if="testResult">
					<text class="test-label">加密结果:</text>
					<text class="test-content">{{ testResult }}</text>
				</view>
			</view> -->
		</view>
	</view>
</template>

<script>
import { aesCipher } from '../../utils/index.js'
import { API_CONFIG } from '../../config/index.js'

export default {
	data() {
		return {
			loading: false,
			wechatLoading: false,
			showPassword: false,
			loginForm: {
				account: '',
				password: ''
			},
			phoneError: '',
			passwordError: '',
			testResult: '',
			redirectUrl: '' // 登录成功后跳转的页面
		}
	},

	onLoad(options) {
		// 获取来源页面URL
		if (options.redirect) {
			this.redirectUrl = decodeURIComponent(options.redirect)
		}
		console.log('登录页面接收到的跳转地址:', this.redirectUrl)
	},

	computed: {
		canLogin() {
			return this.loginForm.account.length === 11 &&
				   this.loginForm.password.length >= 6 &&
				   !this.phoneError &&
				   !this.passwordError
		}
	},
	
	methods: {
		validatePhone() {
			const phone = this.loginForm.account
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
		
		validatePassword() {
			const password = this.loginForm.password
			if (!password) {
				this.passwordError = ''
				return
			}

			if (password.length < 6) {
				this.passwordError = '密码至少6位'
			} else {
				this.passwordError = ''
			}
		},

		// 返回上一页
		handleBack() {
			// 检查是否有上一页
			const pages = getCurrentPages()
			if (pages.length > 1) {
				// 有上一页，直接返回
				uni.navigateBack({
					delta: 1
				})
			} else {
				// 没有上一页，跳转到首页
				uni.switchTab({
					url: '/pages/index/index'
				})
			}
		},

		// 获取用户位置
		getUserLocation() {
			return new Promise((resolve) => {
				// #ifdef MP-WEIXIN
				uni.getLocation({
					type: 'wgs84',
					success: (res) => {
						resolve({
							latitude: res.latitude,
							longitude: res.longitude
						})
					},
					fail: (err) => {
						console.warn('获取位置失败:', err)
						// 使用默认位置
						resolve({
							latitude: '30.29187774658203',
							longitude: '120.08363342285156'
						})
					}
				})
				// #endif

				// #ifndef MP-WEIXIN
				// 非微信环境，使用默认经纬度
				resolve({
					latitude: '30.29187774658203',
					longitude: '120.08363342285156'
				})
				// #endif
			})
		},

		togglePassword() {
			this.showPassword = !this.showPassword
		},
		
		async handleLogin() {
			if (!this.canLogin || this.loading) return
			
			this.loading = true
			
			try {
				// 准备登录数据
				const loginData = {
					account: this.loginForm.account,
					password: this.loginForm.password
				}
				
				console.log('登录数据（加密前）:', loginData)
				
				// 加密登录数据
				const encryptedData = aesCipher.aesEncryptString(JSON.stringify(loginData))
				console.log('加密后的数据:', encryptedData)
				
				// 调用登录接口
				const result = await this.$http.user.login({
					data: encryptedData
				})
				
				console.log('登录响应:', result)
				
				// 处理登录成功 - 修复响应格式判断
				if (result && result.head && result.head.respCode === '0000000') {
					// 保存Access Token
					if (result.body && result.body.access_token) {
						this.$http.httpClient.setAccessToken(result.body.access_token)
						console.log('Access Token已保存:', result.body.access_token)
					}

					// 保存用户信息和userId
					if (result.body) {
						console.log('账号登录返回的body数据:', result.body)

						// 尝试多种可能的userId字段名
						const userId = result.body.userId || result.body.id || result.body.user_id || result.body.memberId
						if (userId) {
							this.$utils.storage.setSync('userId', userId)
							console.log('userId已保存:', userId)
						} else {
							console.warn('登录响应中未找到userId字段，完整body:', result.body)
						}

						// 保存用户信息到 Storage
						this.$utils.storage.setSync('userInfo', result.body)

						// 更新 Vuex 登录状态
						this.$store.commit('login', result.body)
						console.log('Vuex 登录状态已更新')
					}

					this.$utils.showToast('登录成功', 1500, false, 'success')

					// 登录成功后获取 openid
					// await this.fetchOpenIdAfterLogin()

					// 延迟跳转
					setTimeout(() => {
						this.handleLoginSuccess()
					}, 1500)
				} else {
					const errorMsg = (result && result.head && result.head.respContent) || '登录失败，请检查账号密码'
					this.$utils.showToast(errorMsg)
				}
				
			} catch (error) {
				console.error('登录失败:', error)
				this.$utils.showToast('登录失败，请稍后重试')
			} finally {
				this.loading = false
			}
		},

		// 微信获取手机号
		async handleGetPhoneNumber(e) {
			console.log('获取手机号事件:', e)

			if (e.detail.errMsg !== 'getPhoneNumber:ok') {
				// 用户拒绝授权
				if (e.detail.errMsg === 'getPhoneNumber:fail user deny') {
					this.$utils.showToast('您取消了授权')
				} else {
					this.$utils.showToast('获取手机号失败')
				}
				// 直接返回上一个页面
				uni.navigateBack({
					delta: 1,
					fail: () => {
						// 如果无法返回，则跳转到首页
						uni.switchTab({
							url: '/pages/index/index'
						})
					}
				})
				return
			}

			this.wechatLoading = true

			try {
				// 获取用户位置
				const userLocation = await this.getUserLocation()
				console.log('用户位置:', userLocation)

				// 获取code和加密数据
				const { code, encryptedData, iv } = e.detail

				console.log('手机号加密数据:', {
					code,
					encryptedData,
					iv
				})

				// 调用后端接口，传递加密数据和位置信息
				const result = await this.$http.user.wechatLogin({
					phoneCode: code,
					encryptedData: encryptedData,
					iv: iv,
					latitude: userLocation?.latitude || '30.29187774658203',
					longitude: userLocation?.longitude || '120.08363342285156'
				})

				console.log('微信登录响应:', result)

				// 处理登录成功
				if (result && result.head && result.head.respCode === '0000000') {
					// 保存Access Token
					if (result.body && result.body.access_token) {
						this.$http.httpClient.setAccessToken(result.body.access_token)
						console.log('微信登录 Access Token已保存:', result.body.access_token)
					}

					// 保存用户信息和userId
					if (result.body) {
						console.log('微信登录返回的body数据:', result.body)

						// 尝试多种可能的userId字段名
						const userId = result.body.userId || result.body.id || result.body.user_id || result.body.memberId
						if (userId) {
							this.$utils.storage.setSync('userId', userId)
							console.log('userId已保存:', userId)
						} else {
							console.warn('微信登录响应中未找到userId字段，完整body:', result.body)
						}

						// 保存用户信息到 Storage
						this.$utils.storage.setSync('userInfo', result.body)

						// 更新 Vuex 登录状态
						this.$store.commit('login', result.body)
						console.log('Vuex 登录状态已更新')
					}

					this.$utils.showToast('微信登录成功', 1500, false, 'success')

					// 登录成功后获取 openid
					// await this.fetchOpenIdAfterLogin()

					// 延迟跳转
					setTimeout(() => {
						this.handleLoginSuccess()
					}, 1500)
				} else {
					const errorMsg = (result && result.head && result.head.respContent) || '微信登录失败'
					this.$utils.showToast(errorMsg)
				}

			} catch (error) {
				console.error('微信登录失败:', error)
				this.$utils.showToast('微信登录失败，请稍后重试')
			} finally {
				this.wechatLoading = false
			}
		},

		// 跳转到手机号登录页面
		goToPhoneLogin() {
			// 传递重定向地址到手机号登录页面
			const redirectParam = this.redirectUrl ? `?redirect=${encodeURIComponent(this.redirectUrl)}` : ''
			uni.navigateTo({
				url: `/pages/login/phone-login${redirectParam}`
			})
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
								delta: 1,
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
				if (pages.length > 1) {
					// 有上一页，返回上一页
					uni.navigateBack({
						delta: 1
					})
				} else {
					// 没有上一页，跳转到首页
					uni.switchTab({
						url: '/pages/index/index'
					})
				}
			}
		},

		fillTestData() {
			if (API_CONFIG.CURRENT_ENV === 'test') {
				this.loginForm.account = '18857171111'
				this.loginForm.password = 'a111111'
			} else {
				this.loginForm.account = '13997208459'
				this.loginForm.password = '111ldh'
			}
			this.$utils.showToast('测试数据已填充')
		},
		
		testEncryption() {
			const testData = {
				account: this.loginForm.account || '13997208459',
				password: this.loginForm.password || '111ldh'
			}
			
			const encrypted = aesCipher.aesEncryptString(JSON.stringify(testData))
			this.testResult = encrypted
			
			console.log('测试加密:')
			console.log('原始数据:', testData)
			console.log('加密结果:', encrypted)
			
			this.$utils.showToast('加密测试完成，请查看控制台')
		}
	}
}
</script>

<style lang="scss" scoped>
.login-container {
	min-height: 100vh;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 40rpx;
	position: relative;
}

.back-button {
	position: absolute;
	bottom: 60rpx;
	left: 50%;
	transform: translateX(-50%);
	width: 100rpx;
	height: 100rpx;
	background: rgba(255, 255, 255, 0.3);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 10;

	.back-icon {
		font-size: 40rpx;
		color: #fff;
		font-weight: bold;
	}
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
	
	.password-toggle {
		margin-left: 20rpx;
		padding: 10rpx;
		font-size: 28rpx;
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

.divider {
	display: flex;
	align-items: center;
	margin: 40rpx 0;

	.divider-line {
		flex: 1;
		height: 1rpx;
		background: #e0e0e0;
	}

	.divider-text {
		padding: 0 20rpx;
		color: #999;
		font-size: 24rpx;
	}
}

.wechat-login-section {
	margin-bottom: 20rpx;
}

.wechat-login-btn {
	width: 100%;
	height: 100rpx;
	background: linear-gradient(135deg, #07c160 0%, #06ae56 100%);
	color: #fff;
	font-size: 36rpx;
	font-weight: bold;
	border-radius: 50rpx;
	border: none;
	display: flex;
	align-items: center;
	justify-content: center;

	&::after {
		border: none;
	}

	.wechat-icon {
		font-size: 40rpx;
		margin-right: 10rpx;
	}

	&.disabled-btn {
		background: #ccc;
	}
}

.phone-login-link {
	margin-top: 30rpx;
	text-align: center;
	padding: 20rpx;

	text {
		color: #667eea;
		font-size: 28rpx;
		text-decoration: underline;
	}
}

.test-section {
	margin-top: 40rpx;
	padding-top: 40rpx;
	border-top: 1rpx solid #eee;
	
	.test-title {
		font-size: 28rpx;
		color: #333;
		font-weight: bold;
		margin-bottom: 20rpx;
		text-align: center;
	}
	
	.test-buttons {
		display: flex;
		gap: 20rpx;
		margin-bottom: 20rpx;
		
		.test-btn {
			flex: 1;
			height: 60rpx;
			background: #f0f0f0;
			color: #666;
			font-size: 24rpx;
			border-radius: 30rpx;
			border: none;
			
			&::after {
				border: none;
			}
		}
	}
	
	.test-result {
		background: #f8f9fa;
		border-radius: 10rpx;
		padding: 20rpx;
		
		.test-label {
			font-size: 24rpx;
			color: #333;
			font-weight: bold;
			display: block;
			margin-bottom: 10rpx;
		}
		
		.test-content {
			font-size: 20rpx;
			color: #666;
			word-break: break-all;
			line-height: 1.5;
		}
	}
}
</style>