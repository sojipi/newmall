<template>
	<view class="container">
		<view class="list-cell b-b m-t" @click="navTo('/pages/policy/userAgreement')" hover-class="cell-hover" :hover-stay-time="50">
			<text class="cell-tit">用户协议</text>
			<text class="cell-more yticon icon-you"></text>
		</view>
		<view class="list-cell b-b" @click="navTo('/pages/policy/privacy')" hover-class="cell-hover" :hover-stay-time="50">
			<text class="cell-tit">隐私政策</text>
			<text class="cell-more yticon icon-you"></text>
		</view>
		<view class="list-cell" @click="navTo('/pages/account/delete')" hover-class="cell-hover" :hover-stay-time="50">
			<text class="cell-tit">注销账号</text>
			<text class="cell-more yticon icon-you"></text>
		</view>
	
		<!-- <view class="list-cell log-out-btn" @click="toLogout">
			<text class="cell-tit">退出登录</text>
		</view> -->
	</view>
</template>

<script>
	import {  
	    mapMutations  
	} from 'vuex';
	export default {
		data() {
			return {
				
			};
		},
		methods:{
			...mapMutations(['logout']),

			navTo(url){
				uni.navigateTo({
					url
				})
			},
			//退出登录
			toLogout(){
				uni.showModal({
				    content: '确定要退出登录么',
				    success: (e)=>{
				    	if(e.confirm){
				    		this.performLogout();
				    	}
				    }
				});
			},

			// 执行真正的退出登录操作
			performLogout() {
				try {
					// 1. 清理Vuex状态
					this.logout();

					// 2. 清理所有本地存储的登录相关数据
					uni.removeStorageSync('access_token');
					uni.removeStorageSync('userId');
					uni.removeStorageSync('userInfo');
					uni.removeStorageSync('userAddresses');

					// 3. 清理购物车数据
					uni.removeStorageSync('cartItems');

					// 4. 清理HTTP客户端中的token
					if (this.$http && this.$http.httpClient && this.$http.httpClient.setAccessToken) {
						this.$http.httpClient.setAccessToken('');
					}

					// 5. 显示退出成功提示
					uni.showToast({
						title: '退出登录成功',
						icon: 'success'
					});

					// 6. 延迟跳转到登录页面
					setTimeout(() => {
						uni.redirectTo({
							url: '/pages/login/login'
						});
					}, 1000);

				} catch (error) {
					console.error('退出登录失败:', error);
					uni.showToast({
						title: '退出登录失败',
						icon: 'none'
					});
				}
			},
			//switch
			switchChange(e){
				let statusTip = e.detail.value ? '打开': '关闭';
				this.$api.msg(`${statusTip}消息推送`);
			},

		}
	}
</script>

<style lang='scss'>
	page{
		background: $page-color-base;
	}
	.list-cell{
		display:flex;
		align-items:baseline;
		padding: 20upx $page-row-spacing;
		line-height:60upx;
		position:relative;
		background: #fff;
		justify-content: center;
		&.log-out-btn{
			margin-top: 40upx;
			.cell-tit{
				color: $uni-color-primary;
				text-align: center;
				margin-right: 0;
			}
		}
		&.cell-hover{
			background:#fafafa;
		}
		&.b-b:after{
			left: 30upx;
		}
		&.m-t{
			margin-top: 16upx; 
		}
		.cell-more{
			align-self: baseline;
			font-size:$font-lg;
			color:$font-color-light;
			margin-left:10upx;
		}
		.cell-tit{
			flex: 1;
			font-size: $font-base + 2upx;
			color: $font-color-dark;
			margin-right:10upx;
		}
		.cell-tip{
			font-size: $font-base;
			color: $font-color-light;
		}
		switch{
			transform: translateX(16upx) scale(.84);
		}
	}
</style>
