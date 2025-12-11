<template>
	<view class="container">
		<view class="header">
			<text class="title">接口测试页面</text>
		</view>
		
		<view class="content">
			<!-- 接口测试按钮 -->
			<view class="test-section">
				<text class="section-title">接口测试</text>
				<button class="test-btn" @click="testStoreCenterInfo" :loading="loading">
					测试获取商店中心信息
				</button>
				<button class="test-btn" @click="testLogin" :loading="loginLoading">
					测试用户登录 (form-urlencoded)
				</button>
				<button class="test-btn" @click="testLoginForm" :loading="loginFormLoading">
					测试用户登录 (multipart/form-data)
				</button>
				<button class="test-btn" @click="testLoginProject" :loading="loginProjectLoading">
					测试用户登录 (项目内置HTTP客户端)
				</button>
			</view>
			
			<!-- Token管理 -->
			<view class="test-section">
				<text class="section-title">Token管理</text>
				<view class="token-input">
					<input 
						v-model="tokenInput" 
						placeholder="请输入Access Token" 
						class="input"
					/>
					<button class="set-btn" @click="setToken">设置Token</button>
				</view>
				<text class="token-display">当前Token: {{ currentToken || '未设置' }}</text>
			</view>
			
			<!-- 响应结果 -->
			<view class="test-section">
				<text class="section-title">响应结果</text>
				<view class="result-actions">
					<button class="copy-btn" @click="copyResult">复制结果</button>
				</view>
				<view class="result-box">
					<text class="result-text">{{ resultText }}</text>
				</view>
			</view>
			
			<!-- 加解密测试 -->
			<view class="test-section">
				<text class="section-title">AES加解密测试</text>
				<view class="crypto-test">
					<input 
						v-model="testText" 
						placeholder="请输入要加密的文本" 
						class="input"
					/>
					<button class="test-btn" @click="testEncryption">测试加密</button>
					<button class="test-btn" @click="testDecryption">测试解密</button>
				</view>
				<view class="crypto-result">
					<text class="label">加密结果:</text>
					<text class="crypto-text">{{ encryptedText }}</text>
				</view>
				<view class="crypto-result">
					<text class="label">解密结果:</text>
					<text class="crypto-text">{{ decryptedText }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import { aesCipher } from '../../utils/index.js'

export default {
	data() {
		return {
			loading: false,
			loginLoading: false,
			loginFormLoading: false,
			loginProjectLoading: false,
			tokenInput: '',
			currentToken: '',
			resultText: '暂无数据',
			testText: 'Hello World!',
			encryptedText: '',
			decryptedText: ''
		}
	},
	
	onLoad() {
		// 获取当前token
		this.getCurrentToken()
	},
	
	methods: {
		/**
		 * 获取当前token
		 */
		getCurrentToken() {
			this.currentToken = this.$http.httpClient.getAccessToken()
		},
		
		/**
		 * 设置token
		 */
		setToken() {
			if (!this.tokenInput.trim()) {
				this.$utils.showToast('请输入Token')
				return
			}
			
			this.$http.httpClient.setAccessToken(this.tokenInput.trim())
			this.getCurrentToken()
			this.$utils.showToast('Token设置成功')
		},
		
		/**
		 * 测试获取商店中心信息接口
		 */
		async testStoreCenterInfo() {
			this.loading = true
			this.resultText = '请求中...'
			
			try {
				// 直接传递原始数据，公共方法会自动加密
				const requestData = {
					storeId: '986187652866904064',
					userId : '1098828115548966912'
				}
				
				console.log('请求数据:', requestData)
				
				// 直接调用接口，不需要手动加密
				const result = await this.$http.store.getStoreCenterInfo(requestData)
				this.resultText = JSON.stringify(result, null, 2)
				this.$utils.showToast('请求成功', 1500, false, 'success')
			} catch (error) {
				console.error('接口请求失败:', error)
				this.resultText = `请求失败: ${error.message || error}`
				this.$utils.showToast('请求失败')
			} finally {
				this.loading = false
			}
		},
		
		/**
		 * 测试用户登录接口 - form-urlencoded 格式
		 */
		async testLogin() {
			this.loginLoading = true
			this.resultText = '登录测试中 (form-urlencoded)...'
			
			try {
				// 准备测试登录数据
				const loginData = {
					account: '13997208459',
					password: '111ldh'
				}
				
				console.log('登录数据（加密前）:', loginData)
				
				// 加密登录数据
				const encryptedData = aesCipher.aesEncryptString(JSON.stringify(loginData))
				console.log('加密后的数据:', encryptedData)
				console.log('加密数据长度:', encryptedData.length)
				
				// 分析加密数据中可能有问题的字符
				const specialChars = /[+/=\s%&]/g
				const hasSpecialChars = specialChars.test(encryptedData)
				console.log('加密数据包含特殊字符:', hasSpecialChars)
				
				// 尝试多种编码方式
				const methods = [
					{
						name: '直接发送',
						data: `data=${encryptedData}`
					},
					{
						name: 'URL编码',
						data: `data=${encodeURIComponent(encryptedData)}`
					},
					{
						name: 'Base64编码',
						data: `data=${btoa(encryptedData)}`
					},
					{
						name: 'Base64+URL编码',
						data: `data=${encodeURIComponent(btoa(encryptedData))}`
					}
				]
				
				// 逐个尝试不同的编码方式
				for (let i = 0; i < methods.length; i++) {
					const method = methods[i]
					console.log(`\n=== 尝试方法 ${i + 1}: ${method.name} ===`)
					console.log('表单数据:', method.data)
					
					try {
						const result = await this.sendFormRequest(method.data, method.name)
						
						// 检查结果
						if (result && result.head && result.head.respCode === '0000000') {
							console.log(`✅ 方法 "${method.name}" 成功！`)
							this.resultText = `✅ 成功方法: ${method.name}\n` + JSON.stringify(result, null, 2)
							
							// 处理解密和Token保存
							await this.handleLoginSuccess(result, `form-urlencoded (${method.name})`)
							return // 成功后退出
						} else {
							console.log(`❌ 方法 "${method.name}" 失败:`, result)
							if (i === methods.length - 1) {
								// 最后一个方法也失败了
								this.resultText = `❌ 所有方法都失败\n最后尝试结果: ` + JSON.stringify(result, null, 2)
								const errorMsg = (result && result.head && result.head.respContent) || '登录失败'
								this.$utils.showToast(`${errorMsg} (form-urlencoded)`)
							}
						}
					} catch (methodError) {
						console.error(`方法 "${method.name}" 请求失败:`, methodError)
						if (i === methods.length - 1) {
							throw methodError // 最后一个方法失败时抛出错误
						}
					}
				}
				
			} catch (error) {
				console.error('登录测试失败 (form-urlencoded):', error)
				this.resultText = `登录失败 (form-urlencoded): ${error.message || error}`
				this.$utils.showToast('登录测试失败')
			} finally {
				this.loginLoading = false
			}
		},
		
		/**
		 * 发送form-urlencoded请求
		 */
		async sendFormRequest(formData, methodName) {
			return new Promise((resolve, reject) => {
				uni.request({
					url: 'https://www.mdcwin.com/api/appuser/web_pcUser/login',
					method: 'POST',
					data: formData,
					header: {
						'Content-Type': 'application/x-www-form-urlencoded',
						'User-Agent': 'Apifox/1.0.0 (https://apifox.com)',
						'Accept': '*/*'
					},
					success: (res) => {
						console.log(`[${methodName}] 请求成功响应:`, res)
						if (res.statusCode === 200) {
							try {
								const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
								resolve(data)
							} catch (e) {
								console.log(`[${methodName}] 解析响应数据失败，返回原始数据:`, res.data)
								resolve(res.data)
							}
						} else {
							reject(new Error(`HTTP ${res.statusCode}: ${res.data}`))
						}
					},
					fail: (err) => {
						console.error(`[${methodName}] 请求失败:`, err)
						reject(err)
					}
				})
			})
		},
		
		/**
		 * 处理登录成功的逻辑
		 */
		async handleLoginSuccess(result, methodType) {
			// 如果有加密的body字段，尝试解密
			if (result && result.body && typeof result.body === 'string') {
				try {
					const decryptedBody = aesCipher.aesDecryptString(result.body)
					console.log(`解密后的body (${methodType}):`, decryptedBody)
					
					// 尝试解析为JSON
					try {
						result.body = JSON.parse(decryptedBody)
					} catch (parseError) {
						result.body = decryptedBody
					}
					
				} catch (decryptError) {
					console.error(`解密失败 (${methodType}):`, decryptError)
				}
			}
			
			// 根据 head 字段判断登录是否成功并保存Token
			if (result && result.head && result.head.respCode === '0000000') {
				const successMsg = result.head.respContent || '登录成功'
				// 如果解密后的body中有token，保存它
				if (result.body && typeof result.body === 'object' && result.body.accessToken) {
					this.$http.httpClient.setAccessToken(result.body.accessToken)
					this.getCurrentToken()
					this.$utils.showToast(`${successMsg} (${methodType})，Token已保存`, 2000, false, 'success')
				} else {
					this.$utils.showToast(`${successMsg} (${methodType})`, 1500, false, 'success')
				}
			}
		},
		
		/**
		 * 测试用户登录接口 - 使用 multipart/form-data 格式
		 */
		async testLoginForm() {
			this.loginFormLoading = true
			this.resultText = '登录测试中 (multipart/form-data)...'
			
			try {
				// 准备测试登录数据
				const loginData = {
					account: '13997208459',
					password: '111ldh'
				}
				
				console.log('登录数据（加密前）:', loginData)
				
				// 加密登录数据
				const encryptedData = aesCipher.aesEncryptString(JSON.stringify(loginData))
				console.log('加密后的数据:', encryptedData)
				
				// 更好的方法：直接使用 uni.request 发送 multipart/form-data
				// 构建 multipart/form-data 数据
				const boundary = '----formdata-uni-app-' + Date.now()
				const formDataString = [
					`--${boundary}`,
					`Content-Disposition: form-data; name="data"`,
					'',
					encryptedData,
					`--${boundary}--`
				].join('\r\n')
				
				const result = await new Promise((resolve, reject) => {
					uni.request({
						url: 'https://www.mdcwin.com/api/appuser/web_pcUser/login',
						method: 'POST',
						data: formDataString,
						header: {
							'Content-Type': `multipart/form-data; boundary=${boundary}`,
							'User-Agent': 'Apifox/1.0.0 (https://apifox.com)',
							'Accept': '*/*'
						},
						success: (res) => {
							console.log('请求成功响应:', res)
							if (res.statusCode === 200) {
								try {
									const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
									resolve(data)
								} catch (e) {
									console.log('解析响应数据失败，返回原始数据:', res.data)
									resolve(res.data)
								}
							} else {
								reject(new Error(`HTTP ${res.statusCode}: ${res.data}`))
							}
						},
						fail: (err) => {
							console.error('请求失败:', err)
							reject(err)
						}
					})
				})
				
				console.log('登录响应 (multipart):', result)
				this.resultText = JSON.stringify(result, null, 2)
				
				// 如果有加密的body字段，尝试解密
				if (result && result.body && typeof result.body === 'string') {
					try {
						const decryptedBody = aesCipher.aesDecryptString(result.body)
						console.log('解密后的body (multipart):', decryptedBody)
						
						// 尝试解析为JSON
						try {
							result.body = JSON.parse(decryptedBody)
						} catch (parseError) {
							result.body = decryptedBody
						}
						
						// 更新显示的结果
						this.resultText = JSON.stringify(result, null, 2)
					} catch (decryptError) {
						console.error('解密失败 (multipart):', decryptError)
					}
				}
				
				// 根据 head 字段判断登录是否成功
				if (result && result.head && result.head.respCode === '0000000') {
					const successMsg = result.head.respContent || '登录成功'
					// 如果解密后的body中有token，保存它
					if (result.body && typeof result.body === 'object' && result.body.accessToken) {
						this.$http.httpClient.setAccessToken(result.body.accessToken)
						this.getCurrentToken()
						this.$utils.showToast(`${successMsg} (multipart)，Token已保存`, 2000, false, 'success')
					} else {
						this.$utils.showToast(`${successMsg} (multipart)`, 1500, false, 'success')
					}
				} else {
					const errorMsg = (result && result.head && result.head.respContent) || '登录失败'
					this.$utils.showToast(`${errorMsg} (multipart)`)
				}
				
			} catch (error) {
				console.error('登录测试失败 (multipart):', error)
				this.resultText = `登录失败 (multipart): ${error.message || error}`
				this.$utils.showToast('登录测试失败')
			} finally {
				this.loginFormLoading = false
			}
		},
		
		/**
		 * 测试AES加密
		 */
		testEncryption() {
			if (!this.testText.trim()) {
				this.$utils.showToast('请输入要加密的文本')
				return
			}
			
			try {
				this.encryptedText = aesCipher.aesEncryptString(this.testText)
				this.$utils.showToast('加密成功', 1500, false, 'success')
			} catch (error) {
				console.error('加密失败:', error)
				this.$utils.showToast('加密失败')
			}
		},
		
		/**
		 * 测试AES解密
		 */
		testDecryption() {
			if (!this.encryptedText.trim()) {
				this.$utils.showToast('请先进行加密操作')
				return
			}
			
			try {
				this.decryptedText = aesCipher.aesDecryptString(this.encryptedText)
				this.$utils.showToast('解密成功', 1500, false, 'success')
			} catch (error) {
				console.error('解密失败:', error)
				this.$utils.showToast('解密失败')
			}
		},
		
		/**
		 * 测试用户登录接口 - 使用项目内置的HTTP客户端
		 */
		async testLoginProject() {
			this.loginProjectLoading = true
			this.resultText = '登录测试中 (项目内置HTTP客户端)...'
			
			try {
				// 直接传递原始登录数据，公共方法会自动加密
				const loginData = {
					account: '13997208459',
					password: '111ldh'
				}
				
				console.log('登录数据:', loginData)
				
				// 直接调用登录接口，不需要手动加密
				// 登录成功后会自动保存access_token
				const result = await this.$http.user.login(loginData)
				
				console.log('登录响应 (项目内置):', result)
				this.resultText = JSON.stringify(result, null, 2)
				
				// 处理登录结果 - access_token已在接口内部自动保存
				if (result && result.head && result.head.respCode === '0000000') {
					const successMsg = result.head.respContent || '登录成功'
					
					// 刷新当前Token显示（access_token已自动保存）
					this.getCurrentToken()
					
					if (result.body && result.body.access_token) {
						this.$utils.showToast(`${successMsg} (项目内置)，已自动保存Token`, 2000, false, 'success')
					} else {
						this.$utils.showToast(`${successMsg} (项目内置)`, 1500, false, 'success')
					}
				} else {
					const errorMsg = (result && result.head && result.head.respContent) || '登录失败'
					this.$utils.showToast(`${errorMsg} (项目内置)`)
				}
				
			} catch (error) {
				console.error('登录测试失败 (项目内置):', error)
				this.resultText = `登录失败 (项目内置): ${error.message || error}`
				this.$utils.showToast('登录测试失败')
			} finally {
				this.loginProjectLoading = false
			}
		},
		
		/**
		 * 复制响应结果到剪贴板
		 */
		copyResult() {
			if (!this.resultText || this.resultText === '暂无数据') {
				this.$utils.showToast('没有可复制的内容')
				return
			}
			
			// 使用uni.setClipboardData复制到剪贴板
			uni.setClipboardData({
				data: this.resultText,
				success: () => {
					this.$utils.showToast('复制成功')
				},
				fail: (error) => {
					console.error('复制失败:', error)
					this.$utils.showToast('复制失败')
				}
			})
		}
	}
}
</script>

<style scoped>
.container {
	padding: 20rpx;
	background-color: #f5f5f5;
	min-height: 100vh;
}

.header {
	text-align: center;
	margin-bottom: 40rpx;
}

.title {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
}

.content {
	background-color: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
}

.test-section {
	margin-bottom: 40rpx;
	padding-bottom: 30rpx;
	border-bottom: 1rpx solid #eee;
}

.test-section:last-child {
	border-bottom: none;
	margin-bottom: 0;
}

.section-title {
	display: block;
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 20rpx;
}

.test-btn {
	width: 100%;
	height: 80rpx;
	background-color: #007aff;
	color: #fff;
	border: none;
	border-radius: 10rpx;
	font-size: 28rpx;
	margin-bottom: 20rpx;
}

.test-btn:active {
	background-color: #0056cc;
}

.token-input {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;
}

.input {
	flex: 1;
	height: 70rpx;
	border: 1rpx solid #ddd;
	border-radius: 10rpx;
	padding: 0 20rpx;
	font-size: 28rpx;
	margin-right: 20rpx;
}

.set-btn {
	width: 150rpx;
	height: 70rpx;
	background-color: #28a745;
	color: #fff;
	border: none;
	border-radius: 10rpx;
	font-size: 24rpx;
}

.set-btn:active {
	background-color: #1e7e34;
}

.token-display {
	font-size: 24rpx;
	color: #666;
	word-break: break-all;
}

.result-box {
	background-color: #f8f9fa;
	border: 1rpx solid #dee2e6;
	border-radius: 10rpx;
	padding: 20rpx;
	min-height: 200rpx;
}

.result-text {
	font-size: 24rpx;
	color: #333;
	word-break: break-all;
	white-space: pre-wrap;
}

.result-actions {
	display: flex;
	justify-content: flex-end;
	margin-bottom: 10rpx;
}

.copy-btn {
	width: 120rpx;
	height: 50rpx;
	background-color: #6c757d;
	color: #fff;
	border: none;
	border-radius: 6rpx;
	font-size: 24rpx;
}

.copy-btn:active {
	background-color: #5a6268;
}

.crypto-test {
	margin-bottom: 20rpx;
}

.crypto-test .input {
	width: 100%;
	margin-right: 0;
	margin-bottom: 20rpx;
}

.crypto-result {
	margin-bottom: 15rpx;
	padding: 15rpx;
	background-color: #f8f9fa;
	border-radius: 8rpx;
}

.label {
	font-size: 26rpx;
	font-weight: bold;
	color: #333;
	display: block;
	margin-bottom: 10rpx;
}

.crypto-text {
	font-size: 24rpx;
	color: #666;
	word-break: break-all;
}
</style>