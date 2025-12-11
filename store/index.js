import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

const store = new Vuex.Store({
	state: {
		hasLogin: false,
		userInfo: {},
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
		}
	},
	actions: {
	
	}
})

export default store
