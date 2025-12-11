<template>
	<view class="content">
		<image class="success-icon" src="/static/icons/success.png"></image>
		<text class="tit">付款成功</text>
		
		<view class="btn-group">
			<navigator url="/pages/order/order?state=0" open-type="redirect" class="mix-btn">查看订单</navigator>
			<navigator url="/pages/index/index" open-type="switchTab" class="mix-btn hollow">返回首页</navigator>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				
			}
		},
		methods: {
			
		}
	}
</script>

<style lang='scss'>
	.content{
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}
	.success-icon{
		width: 160upx;
		height: 160upx;
		margin-top: 100upx;
	}
	.tit{
		font-size: 32upx;
		color: #333333;
		margin-top: 20upx;
	}
	.btn-group{
		padding-top: 60upx;
		display: flex;
		justify-content: center;
		width: 100%;
	}
	.mix-btn {
		width: 128px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 14px;
		border-radius: 8px;
		margin: 0 10px;
		
		&:first-child {
			margin-left: 0;
		}
		
		&:last-child {
			margin-right: 0;
		}
		
		&:nth-child(1) {
			color: #fff;
			background-color: #FA4D0E;
		}
		
		&.hollow{
			background: #fff;
			color: #333333;
			border: 1px solid #C4C4C4;
		}
	}
</style>