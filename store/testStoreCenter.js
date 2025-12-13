/**
 * 商铺中心数据结构测试文件
 * 用于验证数据结构的正确性和功能完整性
 */

const { StoreCenterDataManager } = require('./storeCenter.js')

// 模拟的商铺中心接口返回数据
const mockApiResponse = {
  "infoList": {
    "storeAdverDesc": "欢迎光临我的卖达客网店，即刻送货上门",
    "advertiseImg": "",
    "otherImg": "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17485072318075.jpeg",
    "firstAdverImg": "",
    "newGoodList": [],
    "promotionGoodList": [
      {
        "id": "1090590126238732288",
        "commodityName": "双汇肘花火腿",
        "fileUrl": "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17491198349851.jpeg",
        "price": "¥12.5 /个",
        "hasShop": 0
      },
      {
        "id": "1090598941382283264",
        "commodityName": "狗牙薯片零食",
        "fileUrl": "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17491204176079.jpeg",
        "price": "¥4.5 /袋",
        "hasShop": 0
      }
    ],
    "activityList": [],
    "secondAdverImg": "",
    "serviceImg": "",
    "recommendedGoodList": [
      {
        "id": "1089791973482696704",
        "commodityName": "康师傅方便面（桶装）",
        "fileUrl": "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17489371992153.jpg",
        "price": "¥5.00 /桶",
        "hasShop": 0
      },
      {
        "id": "1090590126238732288",
        "commodityName": "双汇肘花火腿",
        "fileUrl": "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17491198349851.jpeg",
        "price": "¥12.5 /个",
        "hasShop": 0
      }
    ]
  }
}

/**
 * 测试商铺中心数据管理器
 */
class StoreCenterDataTester {
  constructor() {
    this.manager = new StoreCenterDataManager()
    this.testResults = []
  }
  
  /**
   * 运行所有测试
   */
  async runAllTests() {
    console.log('开始商铺中心数据结构测试...')
    
    try {
      await this.testDataStandardization()
      await this.testDataStorage()
      await this.testDataRetrieval()
      await this.testDataValidation()
      await this.testProductFormatting()
      
      this.printTestResults()
      
      return {
        success: true,
        results: this.testResults,
        summary: this.getTestSummary()
      }
    } catch (error) {
      console.error('测试执行失败:', error)
      return {
        success: false,
        error: error.message,
        results: this.testResults
      }
    }
  }
  
  /**
   * 测试数据标准化
   */
  async testDataStandardization() {
    console.log('测试数据标准化...')
    
    try {
      // 测试标准化过程
      const standardizedData = this.manager.standardizeResponseData(mockApiResponse, 'test_store_123')
      
      // 验证标准化结果
      const validations = [
        {
          name: '店铺ID设置',
          test: () => standardizedData.storeId === 'test_store_123',
          expected: true
        },
        {
          name: '广告描述',
          test: () => standardizedData.storeAdverDesc === mockApiResponse.infoList.storeAdverDesc,
          expected: true
        },
        {
          name: '其他图片URL',
          test: () => standardizedData.advertiseImages.otherImg === mockApiResponse.infoList.otherImg,
          expected: true
        },
        {
          name: '促销商品数量',
          test: () => standardizedData.products.promotion.length === 2,
          expected: true
        },
        {
          name: '推荐商品数量',
          test: () => standardizedData.products.recommended.length === 2,
          expected: true
        },
        {
          name: '新品列表为空',
          test: () => standardizedData.products.new.length === 0,
          expected: true
        }
      ]
      
      validations.forEach(validation => {
        const result = validation.test()
        this.addTestResult('数据标准化', validation.name, result, validation.expected)
      })
      
      // 验证商品数据标准化
      const firstProduct = standardizedData.products.promotion[0]
      const productValidations = [
        {
          name: '商品ID',
          test: () => firstProduct.id === '1090590126238732288',
          expected: true
        },
        {
          name: '商品名称',
          test: () => firstProduct.name === '双汇肘花火腿',
          expected: true
        },
        {
          name: '商品图片URL',
          test: () => firstProduct.imageUrl === 'https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17491198349851.jpeg',
          expected: true
        },
        {
          name: '商品价格',
          test: () => firstProduct.price.amount === 12.5,
          expected: true
        },
        {
          name: '价格单位',
          test: () => firstProduct.price.unit === '个',
          expected: true
        },
        {
          name: '购物车状态',
          test: () => firstProduct.hasShop === 0,
          expected: true
        }
      ]
      
      productValidations.forEach(validation => {
        const result = validation.test()
        this.addTestResult('商品数据标准化', validation.name, result, validation.expected)
      })
      
    } catch (error) {
      this.addTestResult('数据标准化', '测试执行', false, true, error.message)
    }
  }
  
  /**
   * 测试数据存储
   */
  async testDataStorage() {
    console.log('测试数据存储...')
    
    try {
      // 标准化数据
      const standardizedData = this.manager.standardizeResponseData(mockApiResponse, 'test_store_123')
      
      // 存储数据
      await this.manager.saveToStorage(standardizedData)
      
      // 验证存储
      const storedData = await this.manager.getFromStorage('test_store_123')
      
      const validations = [
        {
          name: '存储成功',
          test: () => storedData !== null,
          expected: true
        },
        {
          name: '数据完整性',
          test: () => JSON.stringify(storedData) === JSON.stringify(standardizedData),
          expected: true
        },
        {
          name: '存储时间戳',
          test: () => typeof storedData.lastUpdate === 'number',
          expected: true
        }
      ]
      
      validations.forEach(validation => {
        const result = validation.test()
        this.addTestResult('数据存储', validation.name, result, validation.expected)
      })
      
    } catch (error) {
      this.addTestResult('数据存储', '测试执行', false, true, error.message)
    }
  }
  
  /**
   * 测试数据检索
   */
  async testDataRetrieval() {
    console.log('测试数据检索...')
    
    try {
      // 更新数据到管理器
      const standardizedData = this.manager.standardizeResponseData(mockApiResponse, 'test_store_123')
      await this.manager.updateData(standardizedData)
      
      // 测试各种检索方法
      const validations = [
        {
          name: '获取促销商品',
          test: () => this.manager.getProductsByType('promotion').length === 2,
          expected: true
        },
        {
          name: '获取推荐商品',
          test: () => this.manager.getProductsByType('recommended').length === 2,
          expected: true
        },
        {
          name: '获取新品',
          test: () => this.manager.getProductsByType('new').length === 0,
          expected: true
        },
        {
          name: '获取广告图片',
          test: () => this.manager.getAdvertiseImages().otherImg === mockApiResponse.infoList.otherImg,
          expected: true
        },
        {
          name: '获取店铺描述',
          test: () => this.manager.getStoreAdverDesc() === mockApiResponse.infoList.storeAdverDesc,
          expected: true
        },
        {
          name: '获取特定商品',
          test: () => {
            const product = this.manager.getProductById('1090590126238732288')
            return product && product.name === '双汇肘花火腿'
          },
          expected: true
        }
      ]
      
      validations.forEach(validation => {
        const result = validation.test()
        this.addTestResult('数据检索', validation.name, result, validation.expected)
      })
      
    } catch (error) {
      this.addTestResult('数据检索', '测试执行', false, true, error.message)
    }
  }
  
  /**
   * 测试数据验证
   */
  async testDataValidation() {
    console.log('测试数据验证...')
    
    try {
      // 测试数据有效性验证
      const standardizedData = this.manager.standardizeResponseData(mockApiResponse, 'test_store_123')
      await this.manager.updateData(standardizedData)
      
      const validations = [
        {
          name: '数据有效性',
          test: () => this.manager.isDataValid(),
          expected: true
        },
        {
          name: '数据不为空',
          test: () => this.manager.hasData(),
          expected: true
        },
        {
          name: '促销商品存在',
          test: () => this.manager.hasProducts('promotion'),
          expected: true
        },
        {
          name: '推荐商品存在',
          test: () => this.manager.hasProducts('recommended'),
          expected: true
        },
        {
          name: '新品不存在',
          test: () => !this.manager.hasProducts('new'),
          expected: true
        }
      ]
      
      validations.forEach(validation => {
        const result = validation.test()
        this.addTestResult('数据验证', validation.name, result, validation.expected)
      })
      
      // 测试过期数据
      const expiredData = {
        ...standardizedData,
        lastUpdate: Date.now() - 25 * 60 * 60 * 1000 // 25小时前
      }
      await this.manager.updateData(expiredData)
      
      this.addTestResult('数据验证', '过期数据检测', !this.manager.isDataValid(), true)
      
    } catch (error) {
      this.addTestResult('数据验证', '测试执行', false, true, error.message)
    }
  }
  
  /**
   * 测试商品格式化
   */
  async testProductFormatting() {
    console.log('测试商品格式化...')
    
    try {
      // 测试价格格式化
      const priceTests = [
        { input: "¥12.5 /个", expected: { amount: 12.5, unit: '个' } },
        { input: "¥4.5 /袋", expected: { amount: 4.5, unit: '袋' } },
        { input: "¥5.00 /桶", expected: { amount: 5.0, unit: '桶' } },
        { input: "¥100", expected: { amount: 100, unit: '' } },
        { input: "", expected: { amount: 0, unit: '' } }
      ]
      
      priceTests.forEach(test => {
        const result = this.manager.formatProductPrice(test.input)
        const isCorrect = result.amount === test.expected.amount && result.unit === test.expected.unit
        this.addTestResult('商品格式化', `价格格式化: ${test.input}`, isCorrect, true)
      })
      
      // 测试商品标准化
      const productData = {
        id: "1090590126238732288",
        commodityName: "双汇肘花火腿",
        fileUrl: "https://54c85978-da87-6523-a01a-d3d5b8499369.oss-cn-beijing.aliyuncs.com/image/17491198349851.jpeg",
        price: "¥12.5 /个",
        hasShop: 0
      }
      
      const standardizedProduct = this.manager.standardizeProduct(productData, 'promotion')
      
      const validations = [
        {
          name: '商品ID保留',
          test: () => standardizedProduct.id === productData.id,
          expected: true
        },
        {
          name: '商品名称标准化',
          test: () => standardizedProduct.name === productData.commodityName,
          expected: true
        },
        {
          name: '图片URL保留',
          test: () => standardizedProduct.imageUrl === productData.fileUrl,
          expected: true
        },
        {
          name: '价格格式化',
          test: () => standardizedProduct.price.amount === 12.5 && standardizedProduct.price.unit === '个',
          expected: true
        },
        {
          name: '购物车状态保留',
          test: () => standardizedProduct.hasShop === productData.hasShop,
          expected: true
        },
        {
          name: '商品类型设置',
          test: () => standardizedProduct.type === 'promotion',
          expected: true
        }
      ]
      
      validations.forEach(validation => {
        const result = validation.test()
        this.addTestResult('商品格式化', validation.name, result, validation.expected)
      })
      
    } catch (error) {
      this.addTestResult('商品格式化', '测试执行', false, true, error.message)
    }
  }
  
  /**
   * 添加测试结果
   */
  addTestResult(category, testName, actual, expected, error = null) {
    const passed = actual === expected
    this.testResults.push({
      category,
      testName,
      passed,
      actual,
      expected,
      error,
      timestamp: new Date().toISOString()
    })
    
    const status = passed ? '✅' : '❌'
    console.log(`${status} ${category} - ${testName}: ${passed ? '通过' : '失败'}`)
    if (error) {
      console.error(`  错误: ${error}`)
    }
  }
  
  /**
   * 获取测试摘要
   */
  getTestSummary() {
    const total = this.testResults.length
    const passed = this.testResults.filter(r => r.passed).length
    const failed = total - passed
    const categories = [...new Set(this.testResults.map(r => r.category))]
    
    return {
      total,
      passed,
      failed,
      passRate: total > 0 ? (passed / total * 100).toFixed(2) : 0,
      categories: categories.length,
      timestamp: new Date().toISOString()
    }
  }
  
  /**
   * 打印测试结果
   */
  printTestResults() {
    console.log('\n=== 商铺中心数据结构测试结果 ===')
    
    const summary = this.getTestSummary()
    console.log(`总计: ${summary.total} 个测试`)
    console.log(`通过: ${summary.passed} 个`)
    console.log(`失败: ${summary.failed} 个`)
    console.log(`通过率: ${summary.passRate}%`)
    
    if (summary.failed > 0) {
      console.log('\n失败的测试:')
      this.testResults
        .filter(r => !r.passed)
        .forEach(result => {
          console.log(`❌ ${result.category} - ${result.testName}`)
          console.log(`  期望: ${result.expected}`)
          console.log(`  实际: ${result.actual}`)
          if (result.error) {
            console.log(`  错误: ${result.error}`)
          }
        })
    }
    
    console.log('\n按分类统计:')
    const categoryStats = {}
    this.testResults.forEach(result => {
      if (!categoryStats[result.category]) {
        categoryStats[result.category] = { total: 0, passed: 0 }
      }
      categoryStats[result.category].total++
      if (result.passed) {
        categoryStats[result.category].passed++
      }
    })
    
    Object.entries(categoryStats).forEach(([category, stats]) => {
      const rate = (stats.passed / stats.total * 100).toFixed(2)
      console.log(`${category}: ${stats.passed}/${stats.total} (${rate}%)`)
    })
    
    console.log('\n=== 测试完成 ===')
  }
}

/**
 * 运行测试
 */
export async function runStoreCenterTests() {
  const tester = new StoreCenterDataTester()
  return await tester.runAllTests()
}

/**
 * 快速测试函数
 */
export function quickTest() {
  console.log('执行快速测试...')
  
  const manager = new StoreCenterDataManager()
  
  // 测试价格格式化
  console.log('价格格式化测试:')
  const priceTests = [
    "¥12.5 /个",
    "¥4.5 /袋", 
    "¥5.00 /桶"
  ]
  
  priceTests.forEach(price => {
    const result = manager.formatProductPrice(price)
    console.log(`  ${price} -> 金额: ${result.amount}, 单位: ${result.unit}`)
  })
  
  // 测试数据标准化
  console.log('\n数据标准化测试:')
  const standardized = manager.standardizeResponseData(mockApiResponse, 'test_store')
  console.log(`  促销商品: ${standardized.products.promotion.length} 个`)
  console.log(`  推荐商品: ${standardized.products.recommended.length} 个`)
  console.log(`  店铺描述: ${standardized.storeAdverDesc}`)
  
  console.log('\n快速测试完成！')
}

// 如果直接运行此文件，执行测试
if (typeof module !== 'undefined' && module.exports) {
  runStoreCenterTests().then(result => {
    console.log('测试执行完成:', result.success ? '成功' : '失败')
    process.exit(result.success ? 0 : 1)
  }).catch(error => {
    console.error('测试执行出错:', error)
    process.exit(1)
  })
}