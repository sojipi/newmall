import Vue from 'vue'
import Vuex from 'vuex'
import { createStoreCenterDataManager } from './storeCenter.js'

Vue.use(Vuex)

const store = new Vuex.Store({
	state: {
		hasLogin: false,
		userInfo: {},
		// 商铺中心数据
		storeCenterData: {
			infoList: {
				storeAdverDesc: '',
				advertiseImg: '',
				otherImg: '',
				firstAdverImg: '',
				newGoodList: [],
				promotionGoodList: [],
				activityList: [],
				secondAdverImg: '',
				serviceImg: '',
				recommendedGoodList: []
			},
			timestamp: null,
			storeId: null
		}
	},
	mutations: {
		login(state, provider) {
			state.hasLogin = true;
			state.userInfo = provider;
			// 不再重复保存到 Storage，因为登录页面已经保存过了
			console.log('Vuex状态已更新:', state.userInfo);
		},
		logout(state) {
			state.hasLogin = false;
			state.userInfo = {};
			// 清除所有登录相关的存储
			uni.removeStorage({
                key: 'userInfo'
            })
			uni.removeStorage({
                key: 'userId'
            })
			uni.removeStorage({
                key: 'access_token'
            })
		},
		// 设置商铺中心数据
		setStoreCenterData(state, data) {
			state.storeCenterData = data
			console.log('商铺中心数据已更新:', state.storeCenterData)
		},
		// 清除商铺中心数据
		clearStoreCenterData(state) {
			state.storeCenterData = {
				infoList: {
					storeAdverDesc: '',
					advertiseImg: '',
					otherImg: '',
					firstAdverImg: '',
					newGoodList: [],
					promotionGoodList: [],
					activityList: [],
					secondAdverImg: '',
					serviceImg: '',
					recommendedGoodList: []
				},
				timestamp: null,
				storeId: null
			}
		}
	},
	actions: {
		// 异步设置商铺中心数据
		async updateStoreCenterData({ commit }, { responseData, storeId }) {
			try {
				const manager = createStoreCenterDataManager()
				manager.setStoreCenterData(responseData, storeId)
				const processedData = manager.getStoreCenterData()
				commit('setStoreCenterData', processedData)
				
				// 保存到本地存储
				manager.saveToLocalStorage()
				
				return processedData
			} catch (error) {
				console.error('更新商铺中心数据失败:', error)
				throw error
			}
		},
		
		// 从本地存储加载商铺中心数据
		async loadStoreCenterDataFromStorage({ commit }) {
			try {
				const manager = createStoreCenterDataManager()
				const loaded = manager.loadFromLocalStorage()
				
				if (loaded && !manager.isDataExpired()) {
					commit('setStoreCenterData', manager.getStoreCenterData())
					return manager.getStoreCenterData()
				}
				
				return null
			} catch (error) {
				console.error('从本地存储加载商铺中心数据失败:', error)
				return null
			}
		}
	},
	getters: {
		// 获取商铺中心数据
		storeCenterData: state => state.storeCenterData,
		
		// 获取商品列表（按类型）
		productListByType: state => (type) => {
			const { infoList } = state.storeCenterData
			switch (type) {
				case 'new':
					return infoList.newGoodList
				case 'promotion':
					return infoList.promotionGoodList
				case 'recommended':
					return infoList.recommendedGoodList
				default:
					return []
			}
		},
		
		// 获取广告图片
		advertiseImages: state => {
			const { infoList } = state.storeCenterData
			return {
				firstAdverImg: infoList.firstAdverImg,
				secondAdverImg: infoList.secondAdverImg,
				advertiseImg: infoList.advertiseImg,
				otherImg: infoList.otherImg,
				serviceImg: infoList.serviceImg
			}
		},
		
		// 获取店铺广告描述
		storeAdverDesc: state => state.storeCenterData.infoList.storeAdverDesc,
		
		// 检查数据是否有效
		isStoreCenterDataValid: state => {
			return state.storeCenterData.timestamp && 
				   state.storeCenterData.infoList && 
				   Object.keys(state.storeCenterData.infoList).length > 0
		}
	}
})

export default store
