<template>
	<view class="content b-t">
		<!-- 加载中 -->
		<view v-if="loading" class="loading-container">
			<text class="loading-text">加载中...</text>
		</view>

		<!-- 空状态 -->
		<view v-else-if="addressList.length === 0" class="empty-container">
			<text class="empty-text">暂无收货地址</text>
		</view>

		<!-- 地址列表 -->
		<view v-else>
			<view class="list b-b" v-for="(item, index) in addressList" :key="item.id" @click="checkAddress(item)">
				<view class="wrapper">
					<view class="address-box">
						<text v-if="item.isDefault === '1'" class="tag">默认</text>
						<text class="address">{{item.provinceName}}{{item.cityName}}{{item.districtName}}</text>
					</view>
					<view class="detail-address">
						{{item.detailedAddress}} {{item.houseNumber}}
					</view>
					<view class="u-box">
						<text class="name">{{item.consignee}}</text>
						<text class="mobile">{{item.contactNumber}}</text>
					</view>
					<view class="action-box">
						<view class="default-btn" @click.stop="toggleDefault(item)">
							<text class="default-icon" :class="item.isDefault === '1' ? 'checked' : ''">{{item.isDefault === '1' ? '✓' : ''}}</text>
							<text class="default-text">默认地址</text>
						</view>
					</view>
				</view>
				<view class="right-actions">
					<text class="yticon icon-bianji" @click.stop="addAddress('edit', item)"></text>
					<text class="yticon icon-fork" @click.stop="deleteAddress(item)"></text>
				</view>
			</view>
		</view>

		<button class="add-btn" @click="addAddress('add')">新增地址</button>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				source: 0,
				loading: false,
				addressList: []
			}
		},
		onLoad(option){
			console.log(option.source);
			this.source = option.source;
			this.loadAddressList();
		},
		onShow() {
			// 页面显示时刷新地址列表
			this.loadAddressList();
		},
		methods: {
			// 加载地址列表
			async loadAddressList() {
				this.loading = true;
				try {
					// 获取用户ID
					const userId = this.$utils.storage.getSync('userId');
					console.log('获取用户ID:', userId);
					if (!userId) {
						this.$utils.showToast('请先登录');
						setTimeout(() => {
							uni.navigateTo({
								url: '/pages/login/login'
							});
						}, 1500);
						return;
					}

					// 调用接口获取地址列表
					const result = await this.$http.user.getAddressList({
						userId: userId
					});

					console.log('地址列表响应:', result);

					if (result && result.head && result.head.respCode === '0000000') {
						// 获取地址列表数据
						if (result.body && result.body.data) {
							this.addressList = result.body.data;
						} else {
							this.addressList = [];
						}
					} else {
						const errorMsg = (result && result.head && result.head.respContent) || '获取地址列表失败';
						this.$utils.showToast(errorMsg);
						this.addressList = [];
					}
				} catch (error) {
					console.error('获取地址列表失败:', error);
					this.$utils.showToast('获取地址列表失败，请稍后重试');
					this.addressList = [];
				} finally {
					this.loading = false;
				}
			},

			//选择地址
			checkAddress(item){
				if(this.source == 1){
					//this.$api.prePage()获取上一页实例，在App.vue定义
					this.$api.prePage().addressData = item;
					uni.navigateBack()
				}
			},

			addAddress(type, item){
				uni.navigateTo({
					url: `/pages/address/addressSelect?type=${type}&data=${JSON.stringify(item)}`
				})
			},

			// 切换默认地址
			async toggleDefault(item) {
				// 如果已经是默认地址，不执行操作
				if (item.isDefault === '1') {
					this.$utils.showToast('该地址已是默认地址');
					return;
				}

				try {
					const userId = this.$utils.storage.getSync('userId');
					if (!userId) {
						this.$utils.showToast('请先登录');
						return;
					}

					// 调用设置默认地址接口
					const result = await this.$http.user.setDefaultAddress({
						id: item.id,
						isDefault:'1'
					});

					console.log('设置默认地址响应:', result);

					if (result && result.head && result.head.respCode === '0000000') {
						this.$utils.showToast('设置成功', 1500, false, 'success');
						// 刷新地址列表
						this.loadAddressList();
					} else {
						const errorMsg = (result && result.head && result.head.respContent) || '设置失败';
						this.$utils.showToast(errorMsg);
					}
				} catch (error) {
					console.error('设置默认地址失败:', error);
					this.$utils.showToast('设置失败，请稍后重试');
				}
			},

			// 删除地址
			async deleteAddress(item) {
				const userId = this.$utils.storage.getSync('userId');
				if (!userId) {
					this.$utils.showToast('请先登录');
					return;
				}

				// 弹出确认对话框
				uni.showModal({
					title: '确认删除',
					content: '确定要删除该地址吗?',
					success: async (res) => {
						if (res.confirm) {
							try {
								// 调用删除地址接口
								const result = await this.$http.user.deleteAddress({
									id: item.id,
									userId: userId
								});

								console.log('删除地址响应:', result);

								if (result && result.head && result.head.respCode === '0000000') {
									this.$utils.showToast('删除成功', 1500, false, 'success');
									// 刷新地址列表
									this.loadAddressList();
								} else {
									const errorMsg = (result && result.head && result.head.respContent) || '删除失败';
									this.$utils.showToast(errorMsg);
								}
							} catch (error) {
								console.error('删除地址失败:', error);
								this.$utils.showToast('删除失败，请稍后重试');
							}
						}
					}
				});
			},

			//添加或修改成功之后回调
			refreshList(data, type){
				// 刷新地址列表
				this.loadAddressList();
				console.log('地址已更新:', data, type);
			}
		}
	}
</script>

<style lang='scss'>
	page{
		padding-bottom: 120upx;
	}
	.content{
		position: relative;
	}

	.loading-container, .empty-container {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 100upx 0;
		background: #fff;
	}

	.loading-text, .empty-text {
		font-size: 28upx;
		color: #999;
	}

	.list{
		display: flex;
		align-items: center;
		padding: 20upx 30upx;
		background: #fff;
		position: relative;
	}
	.wrapper{
		display: flex;
		flex-direction: column;
		flex: 1;
	}
	.address-box{
		display: flex;
		align-items: center;
		margin-bottom: 10upx;
		.tag{
			font-size: 24upx;
			color: #FA4D0E;
			margin-right: 10upx;
			background: #FFF5F0;
			border: 1px solid #FFD4C0;
			border-radius: 4upx;
			padding: 4upx 10upx;
			line-height: 1;
		}
		.address{
			font-size: 30upx;
			color: $font-color-dark;
			font-weight: bold;
		}
	}
	.detail-address{
		font-size: 28upx;
		color: $font-color-base;
		margin-bottom: 10upx;
		line-height: 1.5;
	}
	.u-box{
		font-size: 28upx;
		color: $font-color-light;
		margin-top: 6upx;
		.name{
			margin-right: 30upx;
		}
	}
	.action-box{
		margin-top: 16upx;
		.default-btn{
			display: flex;
			align-items: center;
			.default-icon{
				width: 36upx;
				height: 36upx;
				border: 2upx solid #ddd;
				border-radius: 50%;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-right: 10upx;
				font-size: 20upx;
				color: #fff;
				transition: all 0.3s;
				&.checked{
					background: #FA4D0E;
					border-color: #FA4D0E;
				}
			}
			.default-text{
				font-size: 28upx;
				color: $font-color-base;
			}
		}
	}
	.right-actions{
		display: flex;
		align-items: center;
		padding-left: 20upx;
		.yticon{
			display: flex;
			align-items: center;
			height: 80upx;
			font-size: 40upx;
			color: $font-color-light;
			padding: 0 10upx;
		}
		.icon-fork{
			color: #ff4444;
		}
	}

	.add-btn{
		position: fixed;
		left: 30upx;
		right: 30upx;
		bottom: 16upx;
		z-index: 95;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 690upx;
		height: 80upx;
		font-size: 32upx;
		color: #fff;
		background-color: #FA4D0E;
		border-radius: 10upx;
		box-shadow: 1px 2px 5px rgba(250, 77, 14, 0.4);
	}
</style>
