<template>
	<view class="agreement-container">
		<!-- 导航栏 -->
		<view class="nav-bar">
			<view class="nav-left" @click="goBack">
				<image class="back-icon" src="/static/icons/24.svg"></image>
			</view>
			<text class="nav-title">用户协议</text>
			<view class="nav-right"></view>
		</view>

		<!-- 内容区域 -->
		<view class="content-wrapper">
			<view v-if="loading" class="loading-wrapper">
				<text class="loading-text">加载中...</text>
			</view>
			<view v-else-if="error" class="error-wrapper">
				<text class="error-text">{{ error }}</text>
				<view class="retry-btn" @click="loadData">
					<text class="retry-text">重试</text>
				</view>
			</view>
			<view v-else class="content">
				<!-- 渲染富文本内容 -->
				<rich-text :nodes="userProtectionIntroduce"></rich-text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			loading: true,
			error: '',
			userProtectionIntroduce: '' // 存储从接口获取的用户协议内容
		}
	},
	onLoad() {
		this.loadData()
	},
	methods: {
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},

		// 加载数据
		async loadData() {
			this.loading = true
			this.error = ''

			try {
				// 调用接口获取应用介绍
				const result = await this.$http.user.getAppIntroduce()

				// 检查响应
				if (result && result.head && result.head.respCode === '0000000') {
					// 成功获取数据，读取 userProtectionIntroduce
					if (result.body && result.body.userProtectionIntroduce) {
						this.userProtectionIntroduce = result.body.userProtectionIntroduce
					} else {
						this.error = '暂无用户协议内容'
					}
				} else {
					// 接口返回错误
					this.error = result?.head?.respMsg || '获取数据失败'
				}
			} catch (err) {
				console.error('获取用户协议失败:', err)
				this.error = '网络请求失败，请稍后重试'
			} finally {
				this.loading = false
			}
		}
	}
}
</script>

<style lang="scss">
page {
	background: #F5F5F5;
}

.agreement-container {
	width: 750upx;
	min-height: 100vh;
	background: #F5F5F5;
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
		font-size: 32upx;
		color: #333333;
		font-weight: 500;
	}

	.nav-right {
		width: 60upx;
	}
}

/* 内容区域 */
.content-wrapper {
	margin-top: 88upx;
	padding: 20upx;
}

.loading-wrapper {
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 200upx 0;

	.loading-text {
		font-size: 28upx;
		color: #999999;
	}
}

.error-wrapper {
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	padding: 200upx 40upx;

	.error-text {
		font-size: 28upx;
		color: #999999;
		text-align: center;
		margin-bottom: 40upx;
	}

	.retry-btn {
		background: #FA4D0E;
		border-radius: 8upx;
		padding: 20upx 60upx;

		.retry-text {
			font-size: 28upx;
			color: #FFFFFF;
		}
	}
}

.content {
	background: #FFFFFF;
	border-radius: 16upx;
	padding: 40upx;
	min-height: 600upx;
	line-height: 1.8;

	/* 富文本样式优化 */
	/deep/ {
		p {
			margin-bottom: 20upx;
			font-size: 28upx;
			color: #333333;
			line-height: 1.8;
		}

		h1, h2, h3, h4, h5, h6 {
			margin: 30upx 0 20upx;
			font-weight: 600;
			color: #333333;
		}

		h1 {
			font-size: 40upx;
		}

		h2 {
			font-size: 36upx;
		}

		h3 {
			font-size: 32upx;
		}

		img {
			max-width: 100%;
			height: auto;
			margin: 20upx 0;
			border-radius: 8upx;
		}

		a {
			color: #FA4D0E;
			text-decoration: underline;
		}

		ul, ol {
			padding-left: 40upx;
			margin-bottom: 20upx;
		}

		li {
			margin-bottom: 10upx;
			font-size: 28upx;
			color: #333333;
		}
	}
}
</style>
