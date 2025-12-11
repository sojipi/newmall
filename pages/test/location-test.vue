<template>
	<view class="location-test-container">
		<view class="header">
			<text class="title">定位功能测试</text>
		</view>
		
		<view class="test-section">
			<view class="section-title">当前位置信息</view>
			<view class="location-info" v-if="locationData">
				<view class="info-item">
					<text class="label">详细地址：</text>
					<text class="value">{{ locationData.address || '未获取' }}</text>
				</view>
				<view class="info-item">
					<text class="label">经纬度：</text>
					<text class="value">{{ locationData.longitude }}, {{ locationData.latitude }}</text>
				</view>
				<view class="info-item">
					<text class="label">省份：</text>
					<text class="value">{{ locationData.province || '未知' }}</text>
				</view>
				<view class="info-item">
					<text class="label">城市：</text>
					<text class="value">{{ locationData.city || '未知' }}</text>
				</view>
				<view class="info-item">
					<text class="label">区县：</text>
					<text class="value">{{ locationData.district || '未知' }}</text>
				</view>
				<view class="info-item">
					<text class="label">获取时间：</text>
					<text class="value">{{ formatTime(locationData.timestamp) }}</text>
				</view>
			</view>
			<view class="no-location" v-else>
				<text>暂无位置信息</text>
			</view>
		</view>
		
		<view class="button-section">
			<button class="test-btn" @click="testGetLocation" :disabled="loading">
				{{ loading ? '获取中...' : '获取当前位置' }}
			</button>
			<button class="test-btn" @click="testGetCachedLocation">
				获取缓存位置
			</button>
			<button class="test-btn" @click="clearLocationCache">
				清除位置缓存
			</button>
			<button class="test-btn" @click="testLocationPermission">
				测试定位权限
			</button>
		</view>
		
		<view class="log-section">
			<view class="section-title">测试日志</view>
			<scroll-view scroll-y class="log-scroll">
				<view class="log-item" v-for="(log, index) in logs" :key="index">
					<text class="log-time">{{ formatTime(log.time) }}</text>
					<text class="log-content" :class="log.type">{{ log.message }}</text>
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<script>
import LocationUtils from '@/utils/location.js'

export default {
	data() {
		return {
			locationData: null,
			loading: false,
			logs: []
		}
	},
	
	onLoad() {
		this.addLog('页面加载完成', 'info');
		this.loadCachedLocation();
	},
	
	methods: {
		// 测试获取当前位置
		async testGetLocation() {
			this.loading = true;
			this.addLog('开始获取当前位置...', 'info');
			
			try {
				const result = await LocationUtils.requestLocationAndGet({
					showLoading: false,
					saveToStorage: true,
					onSuccess: (data) => {
						this.addLog('定位成功', 'success');
					},
					onFail: (error) => {
						this.addLog(`定位失败: ${error.message}`, 'error');
					}
				});
				
				this.locationData = result;
				this.addLog(`获取位置成功: ${result.address}`, 'success');
				
			} catch (error) {
				this.addLog(`获取位置失败: ${error.message}`, 'error');
			} finally {
				this.loading = false;
			}
		},
		
		// 测试获取缓存位置
		testGetCachedLocation() {
			this.addLog('获取缓存位置...', 'info');
			const cached = LocationUtils.getLocationFromStorage();
			
			if (cached) {
				this.locationData = cached;
				const isExpired = LocationUtils.isLocationExpired(cached);
				this.addLog(`缓存位置: ${cached.address} ${isExpired ? '(已过期)' : '(有效)'}`, 'success');
			} else {
				this.addLog('无缓存位置信息', 'warning');
			}
		},
		
		// 清除位置缓存
		clearLocationCache() {
			try {
				uni.removeStorageSync('userLocation');
				this.locationData = null;
				this.addLog('位置缓存已清除', 'success');
			} catch (error) {
				this.addLog(`清除缓存失败: ${error.message}`, 'error');
			}
		},
		
		// 测试定位权限
		async testLocationPermission() {
			this.addLog('检查定位权限...', 'info');
			
			try {
				const hasAuth = await LocationUtils.checkLocationAuth();
				if (hasAuth) {
					this.addLog('定位权限已授权', 'success');
				} else {
					this.addLog('定位权限被拒绝', 'error');
				}
			} catch (error) {
				this.addLog(`权限检查失败: ${error.message}`, 'error');
			}
		},
		
		// 加载缓存位置
		loadCachedLocation() {
			const cached = LocationUtils.getLocationFromStorage();
			if (cached) {
				this.locationData = cached;
				this.addLog('加载缓存位置信息', 'info');
			}
		},
		
		// 添加日志
		addLog(message, type = 'info') {
			this.logs.unshift({
				message,
				type,
				time: Date.now()
			});
			
			// 限制日志数量
			if (this.logs.length > 50) {
				this.logs = this.logs.slice(0, 50);
			}
		},
		
		// 格式化时间
		formatTime(timestamp) {
			if (!timestamp) return '';
			const date = new Date(timestamp);
			return date.toLocaleString();
		}
	}
}
</script>

<style lang="scss">
.location-test-container {
	padding: 30rpx;
	background-color: #f8f8f8;
	min-height: 100vh;
}

.header {
	text-align: center;
	margin-bottom: 40rpx;
	
	.title {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
	}
}

.test-section {
	background: #fff;
	border-radius: 16rpx;
	padding: 30rpx;
	margin-bottom: 30rpx;
	
	.section-title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 20rpx;
	}
	
	.location-info {
		.info-item {
			display: flex;
			margin-bottom: 16rpx;
			
			.label {
				width: 160rpx;
				font-size: 28rpx;
				color: #666;
				flex-shrink: 0;
			}
			
			.value {
				flex: 1;
				font-size: 28rpx;
				color: #333;
				word-break: break-all;
			}
		}
	}
	
	.no-location {
		text-align: center;
		padding: 60rpx 0;
		color: #999;
		font-size: 28rpx;
	}
}

.button-section {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
	margin-bottom: 30rpx;
	
	.test-btn {
		height: 80rpx;
		background: #007aff;
		color: #fff;
		border-radius: 12rpx;
		font-size: 28rpx;
		border: none;
		
		&:disabled {
			background: #ccc;
		}
		
		&::after {
			border: none;
		}
	}
}

.log-section {
	background: #fff;
	border-radius: 16rpx;
	padding: 30rpx;
	height: 400rpx;
	display: flex;
	flex-direction: column;
	
	.section-title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 20rpx;
	}
	
	.log-scroll {
		flex: 1;
		
		.log-item {
			padding: 12rpx 0;
			border-bottom: 1rpx solid #f0f0f0;
			
			.log-time {
				display: block;
				font-size: 20rpx;
				color: #999;
				margin-bottom: 4rpx;
			}
			
			.log-content {
				display: block;
				font-size: 26rpx;
				line-height: 1.4;
				
				&.info {
					color: #333;
				}
				
				&.success {
					color: #52c41a;
				}
				
				&.warning {
					color: #faad14;
				}
				
				&.error {
					color: #f5222d;
				}
			}
		}
	}
}
</style>