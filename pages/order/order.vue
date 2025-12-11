<template>
	<view class="page">
	
	

		<!-- 标签导航 -->
		<view class="tab-bar">
			<view class="tab-content">
				<view 
					v-for="(item, index) in navList" :key="index" 
					class="tab-item" 
					:class="{active: tabCurrentIndex === index}"
					@click="tabClick(index)"
				>
					<text class="tab-text">{{item.text}}</text>
					<view v-if="tabCurrentIndex === index" class="tab-indicator"></view>
				</view>
			</view>
		</view>

		<!-- 通知区域 -->
		<view class="notice-area" v-if="shouldShowNotice">
			<image class="notice-icon" src="/static/icons/66.svg" mode="aspectFit"></image>
			<text class="notice-text">{{ noticeText }}</text>
		</view>

		<!-- 订单列表 -->
		<scroll-view
			class="order-list"
			scroll-y
			enable-flex
			:show-scrollbar="false"
			@scrolltolower="loadMore"
		>
			<!-- 空白页 -->
			<empty v-if="currentTabData.loaded === true && currentTabData.orderList.length === 0"></empty>
			
			<!-- 订单项 -->
			<view 
				v-for="(item, index) in currentTabData.orderList" :key="index"
				class="order-card"
				@click="goToOrderDetail(item)"
			>
				<!-- 店铺信息和状态 -->
				<view class="order-header">
					<view class="shop-info" @click.stop="goToShop(item.shopId)">
						<text class="shop-name">{{ item.shopName }}</text>
						<image class="shop-arrow" src="/static/icons/chevron-right.png" mode="aspectFit"></image>

					</view>
					<text v-if="tabCurrentIndex !== 0 && item.status !== 'pending'" class="order-status" :style="{ color: item.statusColor }">{{ item.statusText }}</text>
				</view>

				<!-- 商品信息 -->
				<view v-for="(product, productIndex) in item.products" :key="productIndex" class="product-info">
					<view class="product-image-container">
						<image class="product-image" :src="product.productImage" mode="aspectFill"></image>
					</view>
					<view class="product-details">
						<text class="product-name">{{ product.productName }}</text>
						<text class="product-spec">商品规格：{{ product.productSpec }}</text>
						<text class="product-date">{{ formatDate(item.createTime) }}</text>
					</view>
					<view class="product-right">
						<text class="product-price">￥{{ product.productPrice }}</text>
						<text class="product-quantity">X{{ product.productQuantity }}</text>
					</view>
				</view>

				<!-- 分割线 -->
				<view class="divider"></view>

				<!-- 订单信息 -->
				<view class="order-info">
					<text class="order-number" v-if="tabCurrentIndex !=0">配送号：{{ item.deliveryCode }}</text>
					<text class="order-number" v-else>收货人电话：{{ item.buyerPhone }}</text>
					<text class="order-amount" v-if="tabCurrentIndex !=0">已付款：<text class="price">￥{{ item.orderAmount }}</text></text>
				</view>

				<!-- 特殊状态显示 -->
				<view v-if="(item.childStatus === 5 || item.childStatus === 6) && item.orderStatus === '1'" class="delivery-status" @click.stop="showRiderModal(item)">
					<image src="/static/icons/8.png" class="delivery-bg-image"></image>
					<view class="delivery-content">
						<image class="delivery-icon" src="/static/icons/99.svg" mode="aspectFit"></image>
						<text class="delivery-text">点击查看骑手位置</text>
						<view class="delivery-btn">
							<text class="delivery-btn-text">查看</text>
						</view>
					</view>
				</view>

				<!-- 订单金额和操作按钮 -->
				<view class="order-actions-row">
					<text class="order-amount" v-if="tabCurrentIndex === 0">已付款：<text class="price">￥{{ item.orderAmount }}</text></text>
					<view class="order-actions" v-if="item.showActions">
						<button
							v-for="(btn, btnIndex) in item.buttonList"
							:key="btnIndex"
							class="action-btn"
							:style="{ backgroundColor: btn.color, color: btn.color === '#FFFFFF' || btn.color === '#ffffff' || btn.color === 'white' ? '#333333' : 'white' }"
							@click.stop="cancelOrder(item, btn)"
						>
							{{ btn.buttonName }}
						</button>
					</view>
				</view>
			</view>
			
			<uni-load-more :status="currentTabData.loadingType"></uni-load-more>
		</scroll-view>

		<!-- 底部指示器 -->
		<view class="bottom-indicator">
			<view class="indicator-bar"></view>
		</view>

		<!-- 骑手位置弹窗 -->
		<view v-if="showRiderPopup" class="rider-modal-overlay" @click="hideRiderModal">
			<view class="rider-modal" @click.stop>
				<!-- 弹窗标题 -->
				<view class="modal-header">
					<image class="delivery-icon" src="/static/icons/99.svg" mode="aspectFit"></image>
					<text class="modal-title">配送中</text>
				</view>

				<!-- 配送信息 -->
				<view class="delivery-info">
					<view class="info-row">
						<text class="info-label">配送单位</text>
						<text class="info-value">{{ riderDetail.sendCompany || '—' }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">骑手电话</text>
						<text class="info-value" @click.stop="callCourier(riderDetail.courierPhone)" style="text-decoration: underline;">{{ riderDetail.courierPhone || '—' }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">骑手状态</text>
						<text class="info-value">{{ riderDetail.statusDesc || '—' }}</text>
					</view>
				</view>

				<!-- 地图区域 -->
				<view class="map-container">
					<!-- 骑手距离提示 -->
					<view class="distance-tip">
						<image class="distance-icon" src="/static/icons/99.svg" mode="aspectFit"></image>
						<text class="distance-text">骑手距离</text>
						<text class="distance-value">{{ riderDetail.distanceText || '—' }}</text>
					</view>
					
					<!-- 地图 -->
					<view class="map-area">
						<map class="map"
						  id="riderMap"
						  :longitude="mapLongitude"
						  :latitude="mapLatitude"
						  :scale="mapScale"
						  :markers="mapMarkers"
						  show-location>
						</map>
						<!-- 定位到当前位置按钮（右下角） -->
						<view class="location-btn" @click.stop="centerToMyLocation">
							<image class="location-icon" src="/static/icons/location-target.svg" mode="aspectFit"></image>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 取消订单弹窗 -->
		<view v-if="showCancelModal" class="cancel-modal-overlay" @click="hideCancelModal">
			<view class="cancel-modal" @click.stop>
				<!-- 弹窗标题 -->
				<view class="cancel-modal-title">
					<text class="cancel-title-text">{{ (currentCancelButton && currentCancelButton.title) || '取消订单' }}</text>
				</view>

				<!-- 弹窗内容 -->
				<view class="cancel-modal-content">
					<text class="cancel-content-text">{{ (currentCancelButton && currentCancelButton.content) || '已付款的稍后会退回，请及时查收' }}</text>
				</view>

				<!-- 按钮区域 -->
				<view class="cancel-modal-buttons">
					<view class="cancel-button" @click="hideCancelModal">
						<text class="cancel-button-text">{{ (currentCancelButton && currentCancelButton.cancelName) || '取消' }}</text>
					</view>
					<view class="confirm-button" @click="confirmCancelOrder">
						<text class="confirm-button-text">{{ (currentCancelButton && currentCancelButton.confirmName) || '知道了' }}</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 评论弹窗 -->
		<view v-if="showEvaluateModal" class="evaluate-modal-overlay" @click="hideEvaluateModal">
			<view class="evaluate-modal" @click.stop>
				<!-- 弹窗标题 -->
				<view class="evaluate-modal-header">
					<text class="evaluate-title">评论</text>
					<text class="evaluate-close" @click="hideEvaluateModal">×</text>
				</view>

				<!-- 提示信息 -->
				<view v-if="evaluateData.showTip" class="evaluate-tip">
					<text class="tip-text">正负评论只能选一个</text>
				</view>

				<!-- 标签列表 -->
				<scroll-view class="evaluate-tags-scroll" scroll-y>
					<!-- 正面评论 -->
					<view class="evaluate-section">
						<view class="section-title">
							<text class="title-text">正面</text>
						</view>
						<view class="evaluate-tags">
							<view
								v-for="(tag, index) in evaluateData.goodList"
								:key="index"
								class="tag-item"
								:class="{ selected: evaluateData.selectedGoodTags.includes(tag) }"
								@click="toggleGoodTag(tag)"
							>
								<text class="tag-text">{{ tag }}</text>
							</view>
						</view>
					</view>

					<!-- 负面评论 -->
					<view class="evaluate-section">
						<view class="section-title">
							<text class="title-text">负面</text>
						</view>
						<view class="evaluate-tags">
							<view
								v-for="(tag, index) in evaluateData.badList"
								:key="index"
								class="tag-item"
								:class="{ selected: evaluateData.selectedBadTags.includes(tag) }"
								@click="toggleBadTag(tag)"
							>
								<text class="tag-text">{{ tag }}</text>
							</view>
						</view>
					</view>
				</scroll-view>

				<!-- 确定按钮 -->
				<view class="evaluate-submit-btn" @click="submitEvaluate">
					<text class="submit-text">确定</text>
				</view>
			</view>
		</view>
	</view>
</template> 

<script>
	import uniLoadMore from '@/components/uni-load-more/uni-load-more.vue';
	import empty from "@/components/empty";
	import { orderApi, evaluateApi } from '../../api/index.js';
	export default {
		components: {
			uniLoadMore,
			empty
		},
		data() {
			return {
				tabCurrentIndex: 0,
				showRiderPopup: false,
				riderDetail: {
					sendCompany: '',
					courierPhone: '',
					statusDesc: '',
					distanceText: '',
					riderLongitude: null,
					riderLatitude: null,
					buyerLongitude: null,
					buyerLatitude: null
				},
				mapLongitude: 116.397428,
				mapLatitude: 39.90923,
				mapScale: 15,
				mapMarkers: [],
			showCancelModal: false,
			currentCancelItem: null,
			currentCancelButton: null,
			showEvaluateModal: false,
			currentEvaluateOrder: null,
			evaluateData: {
				goodList: [],
				badList: [],
				selectedGoodTags: [],
				selectedBadTags: [],
				showTip: false
			},
				navList: [
					{
						state: 0,
						text: '未完成',
						loadingType: 'more',
						orderList: [],
						offset: 1,
						loaded: false
					},
					{
						state: 1,
						text: '进行中',
						loadingType: 'more',
						orderList: [],
						offset: 1,
						loaded: false
					},
					{
						state: 2,
						text: '已完成',
						loadingType: 'more',
						orderList: [],
						offset: 1,
						loaded: false
					},
					{
						state: 4,
						text: '退换',
						loadingType: 'more',
						orderList: [],
						offset: 1,
						loaded: false
					}
				],
			};
		},
		computed: {
			currentTabData() {
				return this.navList[this.tabCurrentIndex] || {};
			},
			// 通知文本
			noticeText() {
				switch (this.tabCurrentIndex) {
					case 0: // 未完成
						return '未完成订单七天后系统自动删除';
					case 1: // 进行中
						return '与交易、配送有关的事宜请首先联系商家处理。有任何纠纷，卖达客将以消费者权益第一的原则公正协调处理。祝购物愉快!';
					case 3: // 退换
						return '退款须退货，请将货妥善保管好，待商家安排上门取件';
					default:
						return '与交易、配送有关的事宜请首先联系商家处理。有任何纠纷，卖达客将以消费者权益第一的原则公正协调处理。祝购物愉快!';
				}
			},
			// 是否显示通知区域
			shouldShowNotice() {
				// 已完成标签页不显示通知
				return this.tabCurrentIndex !== 2;
			}
		},
		
		onLoad(options){
			// 设置默认标签为"未完成"(索引0)
			this.tabCurrentIndex = options && options.state !== undefined ? +options.state : 0;

			// 默认加载当前标签页数据
			this.loadData();
			
			// 如果有refresh参数，延迟刷新数据
			if (options && options.refresh === 'true') {
				setTimeout(() => {
					this.refreshCurrentTab();
				}, 500);
			}
		},

		// 下拉刷新
		onPullDownRefresh() {
			console.log('触发下拉刷新');
			this.refreshCurrentTab();
		},
		 
		methods: {
			// 获取订单列表
			async loadData(source) {
				let index = this.tabCurrentIndex;
				let navItem = this.navList[index];
				let state = navItem.state;

				// 移除 tabChange 时的 loaded 检查，确保每次切换都会请求接口
				if(navItem.loadingType === 'loading') {
					return;
				}

				// 如果是切换标签页，重置分页
				if (source === 'tabChange') {
					navItem.offset = 1;
					navItem.orderList = [];
					navItem.loaded = false;
					navItem.loadingType = 'more';
				}
				
				navItem.loadingType = 'loading';
				
				try {
					// 获取用户ID
					const userId = uni.getStorageSync('userId') || '488004418403438592';
					
					// 构造请求参数
					const requestData = {
						userId: userId,
						isBuyerSeller: '1', // 1采购 2销售
						orderCategory: '2', // 订单分类：1询盘；2订单
						orderStatus: String(state), // 订单状态
						offset: navItem.offset || 1,
						limit: 10,
						queryKey: '' // 搜索关键字
					};
					
					console.log('获取订单列表请求参数:', requestData);
					
					// 调用接口
					const result = await orderApi.getBuyerOrderList(requestData);
					console.log('订单列表响应:', result);
					
					if (result && result.head && result.head.respCode === '0000000') {
						const orderList = result.body.data || [];

						// 格式化订单数据
						const formattedOrders = this.formatOrderList(orderList);

						if (source === 'refresh' || source === 'tabChange' || navItem.offset === 1) {
							// 刷新、切换标签页或首次加载，替换数据
							navItem.orderList = formattedOrders;
						} else {
							// 加载更多，追加数据
							navItem.orderList = navItem.orderList.concat(formattedOrders);
						}

						// 更新分页信息
						if (formattedOrders.length < 10) {
							// 没有更多数据了
							navItem.loadingType = 'noMore';
						} else {
							// 还有更多数据，准备下次加载
							navItem.loadingType = 'more';
						}

						// 只有在成功加载数据并且有数据时才增加页码
						if (formattedOrders.length > 0) {
							navItem.offset = (navItem.offset || 1) + 1;
						}

						this.$set(navItem, 'loaded', true);
					} else {
						// 接口返回错误
						console.error('获取订单列表失败:', result);
						navItem.loadingType = 'more';
						uni.showToast({
							title: result?.head?.respContent || '获取订单列表失败',
							icon: 'none'
						});
					}
				} catch (error) {
					console.error('获取订单列表异常:', error);
					navItem.loadingType = 'more';
					uni.showToast({
						title: '网络错误，请重试',
						icon: 'none'
					});
				}
			},

			// 格式化订单列表数据
			formatOrderList(orderList) {
				return orderList.map(order => {
					// 获取所有商品信息用于显示
					const products = order.specList && order.specList.map(spec => ({
						productImage: spec.commodityImage || '/static/temp/default-product.jpg',
						productName: spec.commodityName || '商品名称',
						productSpec: spec.commoditySpec || '默认规格',
						productPrice: spec.commodityUnitPrice || '0',
						productQuantity: spec.commodityQuantity || '1'
					})) || [];
					
					return {
						id: order.id,
						orderId: order.id,
						status: this.getOrderStatusKey(order.orderStatus, order.childStatus),
						statusText: order.childStatusDesc || this.getOrderStatusText(order.orderStatus, order.childStatus),
						statusColor: order.childStatusColor || '#999999',
						orderStatus: order.orderStatus,
						childStatus: order.childStatus,
						shopName: order.sellUserName || '店铺名称',
						shopId: order.sellUserId,
						products: products,
						orderNumber: order.id,
						buyerPhone: order.buyerPhone || '', // 添加收货人电话
						deliveryCode: order.deliveryCode || '', // 添加配送号
						orderAmount: order.confirmAmount || '0.00',
						createTime: order.createTime,
						updateTime: order.updateTime,
						hasButton: order.hasButton || false,
						buttonList: order.buttonList || [],
						showActions: order.hasButton && order.buttonList && order.buttonList.length > 0,
						// 原始数据保留，用于操作
						originalData: order
					};
				});
			},
			
			// 获取订单状态键值
			getOrderStatusKey(orderStatus, childStatus) {
				switch(orderStatus) {
					case '0': return 'pending'; // 未完成
					case '1': return 'processing'; // 进行中
					case '2': return 'completed'; // 已完成
					case '3': return 'deleted'; // 已删除
					case '4': return 'refund'; // 退换
					default: return 'unknown';
				}
			},
			
			// 获取订单状态文本
			getOrderStatusText(orderStatus, childStatus) {
				switch(orderStatus) {
					case '0': return '未完成';
					case '1': return '进行中';
					case '2': return '已完成';
					case '3': return '已删除';
					case '4': return '退换';
					default: return '未知状态';
				}
			},

			// 标签点击
			tabClick(index) {
				this.tabCurrentIndex = index;
				this.loadData('tabChange');
			},

			// 取消订单/删除订单
			async cancelOrder(item, button) {
				// 检查是否有按钮信息
				if (!button) {
					return;
				}

				// 特殊处理：如果 buttonId 是 8，跳转到退换页面
				if (button.id === 8 || button.buttonId === 8) {
					uni.navigateTo({
						url: `/pages/order/refund?orderId=${item.orderId}`
					});
					return;
				}

				// 特殊处理：如果 buttonId 是 7，弹出评论弹窗
				if (button.id === 7 || button.buttonId === 7) {
					this.showEvaluateDialog(item);
					return;
				}

				// 显示确认弹窗
				if (button.windowStatus === 1) {
					this.currentCancelItem = item;
					this.currentCancelButton = button;
					this.showCancelModal = true;
				} else {
					// 直接执行操作
					await this.executeOrderAction(item, button);
				}
			},
			
			// 执行订单操作
			async executeOrderAction(item, button) {
				try {
					uni.showLoading({ title: '处理中...' });

					const userId = uni.getStorageSync('userId') || '488004418403438592';

					console.log('按钮信息:', button);
					console.log('订单信息:', item);

					// 统一的请求参数
					const requestData = {
						id: item.orderId,
						buttonId: button.id || button.buttonId,
						userId: userId
					};
					
					// 如果buttonId为9，添加childStatus参数
					if (button.id === 9 || button.buttonId === 9) {
						requestData.childStatus = item.childStatus;
					}

					console.log('请求参数:', requestData);
					console.log('请求URL:', button.url);

					// 使用通用的API调用方法
					const result = await orderApi.executeOrderAction(button.url, requestData);

					if (result && result.head && result.head.respCode === '0000000') {
						uni.hideLoading();
						uni.showToast({
							title: '操作成功',
							icon: 'success'
						});

						// 刷新当前列表
						this.refreshCurrentTab();
					} else {
						uni.hideLoading();
						uni.showToast({
							title: result?.head?.respContent || '操作失败',
							icon: 'none'
						});
					}
				} catch (error) {
					uni.hideLoading();
					console.error('执行订单操作失败:', error);
					uni.showToast({
						title: '网络错误，请重试',
						icon: 'none'
					});
				}
			},

			// 刷新当前标签页数据
			async refreshCurrentTab() {
				const navItem = this.navList[this.tabCurrentIndex];
				navItem.offset = 1; // 确保重置offset参数
				navItem.loaded = false;
				navItem.orderList = [];
				navItem.loadingType = 'more';

				try {
					await this.loadData('refresh');
				} finally {
					// 确保下拉刷新动画停止
					uni.stopPullDownRefresh();
				}
			},

			// 获取状态样式类
			getStatusClass(status) {
				switch(status) {
					case 'delivering':
					case 'pending':
					case 'delivered':
					case 'completed':
						return 'status-active';
					default:
						return 'status-default';
				}
			},

			// 显示骑手位置弹窗
			async showRiderModal(item) {
				try {
					this.showRiderPopup = true;
					// 基础配送信息
					const od = (item && item.originalData) || {};
					this.riderDetail.sendCompany = od.sendCompany || od.deliveryCompany || item.sendCompany || '';
					this.riderDetail.courierPhone = od.courierPhone || od.riderPhone || item.courierPhone || '';
					this.riderDetail.statusDesc = item.statusText || od.childStatusDesc || '';
					// 拉取骑手位置与距离
					if (item && item.orderId) {
						const res = await orderApi.getDistance({ orderId: String(item.orderId) });
						if (res && res.head && res.head.respCode === '0000000') {
							const b = res.body || {};
							const rLng = parseFloat(b.riderLongitude || b.riderLng || 0);
							const rLat = parseFloat(b.riderLatitude || b.riderLat || 0);
							const d = parseFloat(b.distance || 0);
							this.riderDetail.riderLongitude = isNaN(rLng) ? null : rLng;
							this.riderDetail.riderLatitude = isNaN(rLat) ? null : rLat;
							this.riderDetail.buyerLongitude = b.buyerLongitude ? parseFloat(b.buyerLongitude) : null;
							this.riderDetail.buyerLatitude = b.buyerLatitude ? parseFloat(b.buyerLatitude) : null;
							this.riderDetail.distanceText = isNaN(d) ? '' : (d >= 1000 ? (d/1000).toFixed(2) + 'km' : Math.round(d) + 'm');
							// 更新地图
							if (!isNaN(rLng) && !isNaN(rLat) && rLng && rLat) {
								this.mapLongitude = rLng;
								this.mapLatitude = rLat;
							this.mapMarkers = [
								{ id: 1, longitude: rLng, latitude: rLat, title: '骑手', iconPath: '/static/icons/rider.png', width: 28, height: 28 },
							];
							if (this.riderDetail.buyerLongitude && this.riderDetail.buyerLatitude) {
								this.mapMarkers.push({ id: 2, longitude: this.riderDetail.buyerLongitude, latitude: this.riderDetail.buyerLatitude, title: '收货地', iconPath: '/static/icons/location-marker.svg', width: 24, height: 24 });
							}
							}
						}
					}
				} catch (e) {
					console.warn('获取骑手位置失败:', e);
				}
			},

			// 隐藏骑手位置弹窗
			hideRiderModal() {
				this.showRiderPopup = false;
			},
			// 定位到当前用户位置
			centerToMyLocation() {
				try {
					const onSuccess = (res) => {
						if (!res) return;
						this.mapLongitude = res.longitude;
						this.mapLatitude = res.latitude;
						this.mapScale = 16;
					};
					if (typeof wx !== 'undefined' && wx.getLocation) {
						wx.getLocation({ type: 'gcj02', success: onSuccess });
					} else {
						uni.getLocation({ type: 'gcj02', success: onSuccess });
					}
				} catch (e) {
					console.warn('获取当前位置失败:', e);
				}
			},
			// 拨打骑手电话
			callCourier(phone) {
				if (!phone) return;
				uni.makePhoneCall({ phoneNumber: String(phone) });
			},

			// 显示取消订单弹窗
			showCancelOrderModal() {
				this.showCancelModal = true;
			},

			// 隐藏取消订单弹窗
			hideCancelModal() {
				this.showCancelModal = false;
				this.currentCancelItem = null;
				this.currentCancelButton = null;
			},

			// 确认取消订单
			async confirmCancelOrder() {
				if (this.currentCancelItem && this.currentCancelButton) {
					await this.executeOrderAction(this.currentCancelItem, this.currentCancelButton);
					this.hideCancelModal();
				}
			},

			// 显示评论弹窗
			async showEvaluateDialog(item) {
				try {
					uni.showLoading({ title: '加载中...' });
					this.currentEvaluateOrder = item;

					// 获取评论标签列表
					const result = await evaluateApi.getEvaluateList();
					console.log('评论标签列表:', result);

					if (result && result.head && result.head.respCode === '0000000') {
						this.evaluateData.goodList = result.body.goodList || [];
						this.evaluateData.badList = result.body.badList || [];
						this.evaluateData.selectedGoodTags = [];
						this.evaluateData.selectedBadTags = [];
						this.evaluateData.showTip = false;
						this.showEvaluateModal = true;
					} else {
						uni.showToast({
							title: result?.head?.respContent || '获取评论标签失败',
							icon: 'none'
						});
					}
				} catch (error) {
					console.error('获取评论标签失败:', error);
					uni.showToast({
						title: '网络错误，请重试',
						icon: 'none'
					});
				} finally {
					uni.hideLoading();
				}
			},

			// 隐藏评论弹窗
			hideEvaluateModal() {
				this.showEvaluateModal = false;
				this.currentEvaluateOrder = null;
				this.evaluateData.selectedGoodTags = [];
				this.evaluateData.selectedBadTags = [];
				this.evaluateData.showTip = false;
			},

			// 切换正面标签选择状态
			toggleGoodTag(tag) {
				const index = this.evaluateData.selectedGoodTags.indexOf(tag);
				if (index > -1) {
					// 已选中，取消选择
					this.evaluateData.selectedGoodTags.splice(index, 1);
				} else {
					// 未选中，检查是否有负面标签
					if (this.evaluateData.selectedBadTags.length > 0) {
						this.evaluateData.showTip = true;
						setTimeout(() => {
							this.evaluateData.showTip = false;
						}, 2000);
						return;
					}
					this.evaluateData.selectedGoodTags.push(tag);
				}
			},

			// 切换负面标签选择状态
			toggleBadTag(tag) {
				const index = this.evaluateData.selectedBadTags.indexOf(tag);
				if (index > -1) {
					// 已选中，取消选择
					this.evaluateData.selectedBadTags.splice(index, 1);
				} else {
					// 未选中，检查是否有正面标签
					if (this.evaluateData.selectedGoodTags.length > 0) {
						this.evaluateData.showTip = true;
						setTimeout(() => {
							this.evaluateData.showTip = false;
						}, 2000);
						return;
					}
					this.evaluateData.selectedBadTags.push(tag);
				}
			},

			// 提交评论
			async submitEvaluate() {
				const hasGoodTags = this.evaluateData.selectedGoodTags.length > 0;
				const hasBadTags = this.evaluateData.selectedBadTags.length > 0;

				if (!hasGoodTags && !hasBadTags) {
					uni.showToast({
						title: '请至少选择一个评论标签',
						icon: 'none'
					});
					return;
				}

				try {
					uni.showLoading({ title: '提交中...' });

					const userId = uni.getStorageSync('userId') || '488004418403438592';
					const evaluateType = hasGoodTags ? '1' : '2';
					const evaluates = hasGoodTags ? this.evaluateData.selectedGoodTags.join(',') : this.evaluateData.selectedBadTags.join(',');

					const requestData = {
						evaluateType: evaluateType,
						orderId: this.currentEvaluateOrder.orderId,
						evaluates: evaluates,
						userId: userId
					};

					console.log('提交评论:', requestData);

					const result = await evaluateApi.insertEvaluateByOrderId(requestData);

					if (result && result.head && result.head.respCode === '0000000') {
						uni.hideLoading();
						uni.showToast({
							title: '评论成功',
							icon: 'success'
						});
						this.hideEvaluateModal();
						this.refreshCurrentTab();
					} else {
						uni.hideLoading();
						uni.showToast({
							title: result?.head?.respContent || '评论失败',
							icon: 'none'
						});
					}
				} catch (error) {
					uni.hideLoading();
					console.error('提交评论失败:', error);
					uni.showToast({
						title: '网络错误，请重试',
						icon: 'none'
					});
				}
			},
			
			// 格式化日期
			formatDate(dateStr) {
				if (!dateStr) return '';
				try {
					const date = new Date(dateStr);
					const year = date.getFullYear();
					const month = String(date.getMonth() + 1).padStart(2, '0');
					const day = String(date.getDate()).padStart(2, '0');
					const hours = String(date.getHours()).padStart(2, '0');
					const minutes = String(date.getMinutes()).padStart(2, '0');
					const seconds = String(date.getSeconds()).padStart(2, '0');
					return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
				} catch (error) {
					return dateStr;
				}
			},
			
			// 加载更多数据
			loadMore() {
				const navItem = this.navList[this.tabCurrentIndex];

				// 如果正在加载或没有更多数据，则不执行
				if (navItem.loadingType === 'loading' || navItem.loadingType === 'noMore') {
					console.log('下拉加载被阻止:', navItem.loadingType);
					return;
				}

				console.log('触发下拉加载更多，当前offset:', navItem.offset);
				// 调用loadData方法，传递'loadMore'参数
				this.loadData('loadMore');
			},

			// 跳转到店铺页面
			goToShop(shopId) {
				if (shopId) {
					uni.navigateTo({
						url: `/pages/shop/shop?shopId=${shopId}`
					});
				}
			},
			
			// 跳转到订单详情页面
			goToOrderDetail(orderItem) {
				if (orderItem && orderItem.orderId) {
					// 传递订单状态，用于订单详情页面判断数据结构
					const orderStatus = orderItem.orderStatus || '0';
					uni.navigateTo({
						url: `/pages/order/orderDetail?orderId=${orderItem.orderId}&orderStatus=${orderStatus}`
					});
				}
			}
		},
	}
</script>

<style lang="scss">
	page {
		background: #F5F5F5;
		height: 100%;
	}

	.page {
		background: #F5F5F5;
		height: 100vh;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	// 状态栏
	.status-bar {
		height: 44px;
		background: white;
	}

	// 顶部导航栏
	.header {
		background: white;
		height: 45px;
		position: relative;
		
		.header-content {
			display: flex;
			align-items: center;
			justify-content: space-between;
			height: 100%;
			padding: 0 10px;
			
			.back-icon {
				width: 20px;
				height: 20px;
			}
			
			.title {
				position: absolute;
				left: 50%;
				top: 50%;
				transform: translate(-50%, -50%);
				font-size: 18px;
				font-weight: 400;
				color: #333333;
			}
			
			.header-right {
				.mode-switch {
					display: flex;
					align-items: center;
					background: rgba(255, 255, 255, 0.60);
					border-radius: 25px;
					border: 0.5px solid rgba(150.96, 150.96, 150.96, 0.20);
					padding: 7px 13px;
					gap: 6px;
					
					.mode-icon {
						width: 18px;
						height: 18px;
					}
				}
			}
		}
	}

	// 标签导航
	.tab-bar {
		background: white;
		height: 40px;
		width: 100%;
		z-index: 10;
		
		.tab-content {
			display: flex;
			height: 100%;
			
			.tab-item {
				flex: 1;
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				position: relative;
				
				.tab-text {
					font-size: 15px;
					color: #999999;
					
					&.active {
						color: #333333;
					}
				}
				
				&.active .tab-text {
					color: #333333;
				}
				
				.tab-indicator {
					position: absolute;
					bottom: 3px;
					width: 15px;
					height: 3px;
					background-color: #FA4D0E; /* 橙色 */
					border-radius: 1.5px; /* 圆角效果 */
				}
			}
		}
	}

	// 通知区域
	.notice-area {
		margin: 10px;
		background: rgba(250, 77, 14, 0.10);
		border-radius: 6px;
		padding: 12px 15px;
		display: flex;
		align-items: center;
		gap: 10px;
		
		.notice-icon {
			width: 40rpx;
			height: 40rpx;
			flex-shrink: 0;
		}
		
		.notice-text {
			font-size: 14px;
			color: #FA4D0E;
			line-height: 1.4;
			flex: 1;
		}
	}

	// 订单列表
	.order-list {
		flex: 1;
		padding: 0 10px;
		height: 0; // 关键：确保flex布局中scroll-view能够正确计算高度
	}

	// 订单卡片
	.order-card {
		background: white;
		border-radius: 6px;
		margin-bottom: 10px;
		margin-top: 10px;
		box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.05);
		overflow: hidden;
		
		// 订单头部
		.order-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 10px;
			
			.shop-info {
				display: flex;
				align-items: center;
				gap: 8px;
				
				.shop-arrow {
					width: 20px;
					height: 20px;
					
				}
				
				.shop-name {
					font-size: 15px;
					color: #333333;
				}
			}
			
			.order-status {
				font-size: 12px;
			}
		}
		
		// 商品信息
		.product-info {
			display: flex;
			padding: 0 10px 20px;
			gap: 15px;
			
			.product-image-container {
				.product-image {
					width: 81px;
					height: 81px;
					border-radius: 8px;
					background: #D9D9D9;
				}
			}
			
			.product-details {
				flex: 1;
				display: flex;
				flex-direction: column;
				gap: 8px;
				
				.product-name {
					font-size: 16px;
					color: black;
					font-weight: 400;
				}
				
				.product-spec {
					font-size: 12px;
					color: #999999;
				}
				
				.product-date {
					font-size: 12px;
					color: #999999;
				}
			}
			
			.product-right {
				display: flex;
				flex-direction: column;
				align-items: flex-end;
				gap: 8px;
				
				.product-price {
					font-size: 15px;
					color: #FE511D;
				}
				
				.product-quantity {
					font-size: 12px;
					color: #999999;
				}
			}
		}
		
		// 分割线
		.divider {
			height: 1px;
			background: #EFEFEF;
			margin: 0 10px;
		}
		
		// 订单信息
		.order-info {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 10px;

			.order-number {
				font-size: 12px;
				color: #333333;
			}

			.order-amount {
				font-size: 12px;
				color: #333333;

				// 价格部分橙色
				.price {
					color: #FA4D0E;
				}
			}
		}

		// 订单金额和操作按钮行
		.order-actions-row {
			display: flex;
			justify-content: flex-end;
			align-items: center;
			padding: 10px;

			.order-amount {
				font-size: 12px;
				color: #333333;
				margin-right: auto;

				// 价格部分橙色
				.price {
					color: #FA4D0E;
				}
			}

			.order-actions {
				display: flex;
				gap: 10px;
			}
		}
		
		// 配送状态
		.delivery-status {
			margin: 0 8px 10px;
			background: linear-gradient(270deg, rgba(250, 77, 14, 0.05) 0%, rgba(255, 28.53, 28.53, 0.05) 100%);
			border-radius: 4px;
			border: 1px solid rgba(250, 77, 14, 0.15);
			opacity: 0.8;
			position: relative;
		

		.delivery-bg-image {
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			object-fit: cover;
			z-index: 1;
			mix-blend-mode: luminosity;
		}

		.delivery-content {
			display: flex;
			align-items: center;
			position: relative;
			z-index: 2;
				padding: 14px 12px;
				gap: 8px;
				
				.delivery-icon {
					width: 14px;
					height: 14px;
				}
				
				.delivery-text {
					flex: 1;
					font-size: 12px;
					color: #FA4D0E;
				}
				
				.delivery-btn {
					background: #FA4D0E;
					border-radius: 100px;
					padding: 5px 18px;
					
					.delivery-btn-text {
						font-size: 12px;
						color: white;
					}
				}
			}
		}
		
		// 操作按钮样式
		.action-btn {
			width: 200rpx;
			height: 60rpx;
			border-radius: 4px;
			font-size: 14px;
			display: flex;
			align-items: center;
			justify-content: center;
			border: none;
		}
	}

	// 底部指示器
	.bottom-indicator {
		height: 34px;
		display: flex;
		justify-content: center;
		align-items: center;
		
		.indicator-bar {
			width: 134px;
			height: 5px;
			background: rgba(0, 0, 0, 0.85);
			border-radius: 2.5px;
		}
	}

	// 骑手位置弹窗
	.rider-modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		
		.rider-modal {
			width: 320px;
			height: 388px;
			background: white;
			border-radius: 8px;
			overflow: hidden;
			
			// 弹窗标题
			.modal-header {
				display: flex;
				align-items: center;
				justify-content: center;
				padding: 18px 0 22px;
				gap: 8px;
				
				.delivery-icon {
					width: 14px;
					height: 14px;
				}
				
				.modal-title {
					font-size: 16px;
					color: black;
					font-weight: 400;
				}
			}
			
			// 配送信息
			.delivery-info {
				padding: 0 13px;
				
				.info-row {
					display: flex;
					justify-content: space-between;
					align-items: center;
					height: 20px;
					margin-bottom: 14px;
					
					.info-label {
						font-size: 14px;
						color: rgba(0, 0, 0, 0.62);
					}
					
					.info-value {
						font-size: 14px;
						color: black;
					}
				}
			}
			
			// 地图容器
			.map-container {
				padding: 0 13px;
				margin-top: 21px;
				
				.distance-tip {
					display: flex;
					align-items: center;
					height: 40px;
					background: linear-gradient(270deg, rgba(250, 77, 14, 0.05) 0%, rgba(255, 28.53, 28.53, 0.05) 100%);
					border-radius: 4px;
					border: 1px solid rgba(250, 77, 14, 0.15);
					padding: 0 12px;
					margin-bottom: 0;
					
					.distance-icon {
						width: 14px;
						height: 14px;
						margin-right: 12px;
					}
					
					.distance-text {
						flex: 1;
						font-size: 12px;
						color: #FA4D0E;
					}
					
					.distance-value {
						font-size: 12px;
						color: #FA4D0E;
					}
				}
				
					.map-area {
						position: relative;
						width: 296px;
						height: 158px;
						margin-top: 0;
						
						.map {
							width: 100%;
							height: 100%;
							border-radius: 4px;
						}
					
					.map-bg {
						width: 100%;
						height: 100%;
						border-radius: 4px;
					}
					
					.location-btn {
  position: absolute;
  right: 24rpx;
  bottom: 24rpx;
  width: 88rpx;
  height: 88rpx;
  background: #FFF;
  border-radius: 16rpx;
  border: 2rpx solid #DADADA;
  box-shadow: 0 0 20rpx 0 rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.location-icon {
  width: 48rpx;
  height: 48rpx;
}
					
					.rider-marker {
						position: absolute;
						left: 95px;
						bottom: 31px;
						width: 20px;
						height: 20px;
					}
				}
			}
		}
	}

	/* load-more */
	.uni-load-more {
		display: flex;
		flex-direction: row;
		height: 80upx;
		align-items: center;
		justify-content: center;
	}
	
	.uni-load-more__text {
		font-size: 28upx;
		color: #999;
	}
	
	.uni-load-more__img {
		height: 24px;
		width: 24px;
		margin-right: 10px;
	}
	
	.uni-load-more__img>view {
		position: absolute;
	}
	
	.uni-load-more__img>view view {
		width: 6px;
		height: 2px;
		border-top-left-radius: 1px;
		border-bottom-left-radius: 1px;
		background: #999;
		position: absolute;
		opacity: .2;
		transform-origin: 50%;
		animation: load 1.56s ease infinite;
	}
	
	.uni-load-more__img>view view:nth-child(1) {
		transform: rotate(90deg);
		top: 2px;
		left: 9px;
	}
	
	.uni-load-more__img>view view:nth-child(2) {
		transform: rotate(180deg);
		top: 11px;
		right: 0;
	}
	
	.uni-load-more__img>view view:nth-child(3) {
		transform: rotate(270deg);
		bottom: 2px;
		left: 9px;
	}
	
	.uni-load-more__img>view view:nth-child(4) {
		top: 11px;
		left: 0;
	}
	
	.load1,
	.load2,
	.load3 {
		height: 24px;
		width: 24px;
	}
	
	.load2 {
		transform: rotate(30deg);
	}
	
	.load3 {
		transform: rotate(60deg);
	}
	
	.load1 view:nth-child(1) {
		animation-delay: 0s;
	}
	
	.load2 view:nth-child(1) {
		animation-delay: .13s;
	}
	
	.load3 view:nth-child(1) {
		animation-delay: .26s;
	}
	
	.load1 view:nth-child(2) {
		animation-delay: .39s;
	}
	
	.load2 view:nth-child(2) {
		animation-delay: .52s;
	}
	
	.load3 view:nth-child(2) {
		animation-delay: .65s;
	}
	
	.load1 view:nth-child(3) {
		animation-delay: .78s;
	}
	
	.load2 view:nth-child(3) {
		animation-delay: .91s;
	}
	
	.load3 view:nth-child(3) {
		animation-delay: 1.04s;
	}
	
	.load1 view:nth-child(4) {
		animation-delay: 1.17s;
	}
	
	.load2 view:nth-child(4) {
		animation-delay: 1.3s;
	}
	
	.load3 view:nth-child(4) {
		animation-delay: 1.43s;
	}
	
	@-webkit-keyframes load {
		0% {
			opacity: 1;
		}
	
		100% {
			opacity: .2;
		}
	}

	// 取消订单弹窗
	.cancel-modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;

		.cancel-modal {
			width: 320px;
			height: 180px;
			background: white;
			border-radius: 8px;
			position: relative;

			.cancel-modal-title {
				position: absolute;
				left: 50%;
				top: 23px;
				transform: translateX(-50%);
				text-align: center;
				width: 100%;

				.cancel-title-text {
					color: #333333;
					font-size: 18px;
					font-family: "PingFang SC";
					font-weight: 400;
				}
			}

			.cancel-modal-content {
				position: absolute;
				left: 50%;
				top: 64px;
				transform: translateX(-50%);
				text-align: center;
				width: 100%;

				.cancel-content-text {
					color: #333333;
					font-size: 14px;
					font-family: "PingFang SC";
					font-weight: 400;
				}
			}

			.cancel-modal-buttons {
				position: absolute;
				top: 108px;
				display: flex;
				gap: 12px;

				.cancel-button {
					position: absolute;
					left: 31px;
					width: 128px;
					height: 40px;
					background: white;
					border-radius: 8px;
					border: 1px solid #C4C4C4;
					display: flex;
					align-items: center;
					justify-content: center;

					.cancel-button-text {
						color: #333333;
						font-size: 14px;
						font-family: "PingFang SC";
						font-weight: 400;
					}
				}

				.confirm-button {
					position: absolute;
					left: 171px;
					width: 128px;
					height: 40px;
					background: #FA4D0E;
					border-radius: 8px;
					display: flex;
					align-items: center;
					justify-content: center;

					.confirm-button-text {
						color: white;
						font-size: 14px;
						font-family: "PingFang SC";
						font-weight: 400;
					}
				}
			}
		}
	}

	// 评论弹窗
	.evaluate-modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;

		.evaluate-modal {
			width: 640upx;
			max-height: 80vh;
			background: white;
			border-radius: 16upx;
			display: flex;
			flex-direction: column;

			.evaluate-modal-header {
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 30upx 40upx;
				border-bottom: 1px solid #EFEFEF;

				.evaluate-title {
					font-size: 32upx;
					color: #333333;
					font-weight: 500;
				}

				.evaluate-close {
					font-size: 48upx;
					color: #999999;
					cursor: pointer;
				}
			}

			.evaluate-tip {
				position: absolute;
				top: 50%;
				left: 50%;
				transform: translate(-50%, -50%);
				background: rgba(0, 0, 0, 0.8);
				border-radius: 8upx;
				padding: 20upx 40upx;
				z-index: 10001;
				animation: fadeInOut 2s ease-in-out;

				.tip-text {
					font-size: 28upx;
					color: white;
				}
			}

			@keyframes fadeInOut {
				0% {
					opacity: 0;
				}
				10% {
					opacity: 1;
				}
				90% {
					opacity: 1;
				}
				100% {
					opacity: 0;
				}
			}

			.evaluate-tags-scroll {
				flex: 1;
				max-height: 700upx;

				.evaluate-section {
					margin-bottom: 20upx;

					.section-title {
						padding: 20upx 40upx 15upx;

						.title-text {
							font-size: 28upx;
							color: #333333;
							font-weight: 500;
						}
					}

					.evaluate-tags {
						padding: 0 40upx;
						display: flex;
						flex-wrap: wrap;
						gap: 20upx;

						.tag-item {
							padding: 12upx 24upx;
							background: #F5F5F5;
							border-radius: 8upx;
							border: 1px solid #E0E0E0;
							cursor: pointer;

							&.selected {
								background: rgba(250, 77, 14, 0.1);
								border-color: #FA4D0E;

								.tag-text {
									color: #FA4D0E;
								}
							}

							.tag-text {
								font-size: 26upx;
								color: #333333;
							}
						}
					}
				}
			}

			.evaluate-submit-btn {
				margin: 0 40upx 30upx;
				height: 80upx;
				background: #FA4D0E;
				border-radius: 16upx;
				display: flex;
				align-items: center;
				justify-content: center;
				cursor: pointer;

				.submit-text {
					font-size: 28upx;
					color: white;
					font-weight: 500;
				}
			}
		}
	}
</style>
