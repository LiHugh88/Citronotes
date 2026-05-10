// pages/add/add.js
Page({
    data: {
      type: "expense",
      amount: "",
      selectedCategory: "food",
      remark: "",
      categories: [
        // 支出分类 - 使用emoji
        { id: "food", name: "餐饮", emoji: "🍽️", type: "expense" },
        { id: "shopping", name: "购物", emoji: "🛍️", type: "expense" },
        { id: "daily", name: "日用", emoji: "🧴", type: "expense" },
        { id: "transport", name: "交通", emoji: "🚗", type: "expense" },
        { id: "vegetable", name: "蔬菜", emoji: "🥦", type: "expense" },
        { id: "fruit", name: "水果", emoji: "🍎", type: "expense" },
        { id: "snack", name: "零食", emoji: "🍫", type: "expense" },
        { id: "sport", name: "运动", emoji: "⚽", type: "expense" },
        { id: "entertainment", name: "娱乐", emoji: "🎬", type: "expense" },
        { id: "communication", name: "通讯", emoji: "📱", type: "expense" },
        { id: "clothing", name: "服饰", emoji: "👕", type: "expense" },
        { id: "beauty", name: "美容", emoji: "💄", type: "expense" },
        { id: "housing", name: "住房", emoji: "🏠", type: "expense" },
        { id: "home", name: "居家", emoji: "🛋️", type: "expense" },
        { id: "elder", name: "长辈", emoji: "👴", type: "expense" },
        { id: "social", name: "社交", emoji: "👥", type: "expense" },
        { id: "travel", name: "旅行", emoji: "✈️", type: "expense" },
        { id: "liquor", name: "烟酒", emoji: "🍷", type: "expense" },
        { id: "digital", name: "数码", emoji: "💻", type: "expense" },
        { id: "medical", name: "医疗", emoji: "🏥", type: "expense" },
        { id: "gift", name: "礼物", emoji: "🎁", type: "expense" },
        { id: "office", name: "办公", emoji: "📎", type: "expense" },
        { id: "repair", name: "维修", emoji: "🔧", type: "expense" },
        { id: "relative", name: "亲友", emoji: "👨‍👩‍👧", type: "expense" },
        { id: "express", name: "快递", emoji: "📦", type: "expense" },
        { id: "supermarket", name: "超市", emoji: "🛒", type: "expense" },
        { id: "takeout", name: "外卖", emoji: "🍔", type: "expense" },
        { id: "socialSecurity", name: "社保", emoji: "📋", type: "expense" },
        // 收入分类 - 使用emoji
        { id: "salary", name: "工资", emoji: "💰", type: "income" },
        { id: "bonus", name: "奖金", emoji: "🎉", type: "income" },
        { id: "investment", name: "投资", emoji: "📈", type: "income" },
        { id: "partTime", name: "兼职", emoji: "💼", type: "income" },
        { id: "giftIncome", name: "礼金", emoji: "🧧", type: "income" },
      ],
      // 根据当前 type 过滤后的分类显示列表
      displayCategories: [],
    },
  
    onLoad: function (options) {
      // 默认选择支出类型的第一个分类
      this.setData({
        selectedCategory: "food",
      });
      // 初始化显示的分类
      const display = this.data.categories.filter(
        (item) => item.type === this.data.type
      );
      this.setData({ displayCategories: display });
    },
  
    switchType: function (e) {
      const type = e.currentTarget.dataset.type;
      // 切换到新类型的第一个分类
      const firstCategory = this.data.categories.find(
        (item) => item.type === type
      );
      this.setData({
        type: type,
        selectedCategory: firstCategory ? firstCategory.id : "food",
      });
      // 更新显示的分类
      const display = this.data.categories.filter((item) => item.type === type);
      this.setData({ displayCategories: display });
    },
  
    selectCategory: function (e) {
      const categoryId = e.currentTarget.dataset.id;
      this.setData({
        selectedCategory: categoryId,
      });
    },
  
    onAmountInput: function (e) {
      this.setData({
        amount: e.detail.value,
      });
    },
  
    onRemarkInput: function (e) {
      this.setData({
        remark: e.detail.value,
      });
    },
  
    saveRecord: function () {
        const { type, amount, selectedCategory, remark } = this.data;
      
        if (!amount || parseFloat(amount) <= 0) {
          wx.showToast({
            title: "请输入金额",
            icon: "none",
          });
          return;
        }
      
        // 获取选中的分类信息
        const category = this.data.categories.find(
          (item) => item.id === selectedCategory
        );
      
        // 创建记录对象
        const record = {
          id: Date.now(),
          type: type,
          amount: parseFloat(amount),
          category: {
            id: category.id,
            name: category.name,
            emoji: category.emoji,
          },
          remark: remark,
          date: this.formatDate(new Date()),
          day: this.getDayOfWeek(new Date()),
          timestamp: Date.now(),
        };
      
        // 保存到全局数据
        const app = getApp();
        if (!app.globalData.records) {
          app.globalData.records = [];
        }
        app.globalData.records.unshift(record);
      
        // 保存到本地存储
        try {
          wx.setStorageSync("records", app.globalData.records);
        } catch (e) {
          console.error("保存记录失败:", e);
        }
      
        // 显示成功提示
        wx.showToast({
          title: "记录成功",
          icon: "success",
          duration: 1500,
          success: () => {
            setTimeout(() => {
              console.log('保存成功，准备返回');
              
              // 返回到明细页面（tabbar的第一个页面）
              wx.switchTab({
                url: '/pages/index/index',
                success: () => {
                  console.log('成功切换到首页');
                  
                  // 如果需要刷新首页数据，可以在这里触发事件
                  const eventChannel = this.getOpenerEventChannel();
                  if (eventChannel && eventChannel.emit) {
                    eventChannel.emit('refreshData', { refresh: true });
                  }
                },
                fail: (err) => {
                  console.log('switchTab 失败:', err);
                  wx.reLaunch({
                    url: '/pages/index/index'
                  });
                }
              });
            }, 1500);
          }
        });
    },
  
    goBack: function () {
        console.log('点击了取消按钮');
        
        // 获取当前页面栈
        const pages = getCurrentPages();
        console.log('当前页面栈长度:', pages.length);
        
        // 如果是第一个页面（通过 switchTab 进入）
        if (pages.length <= 1) {
          console.log('当前是第一个页面，使用 switchTab 返回首页');
          
          // 返回到明细页面（tabbar的第一个页面）
          wx.switchTab({
            url: '/pages/index/index',
            success: () => {
              console.log('成功切换到首页');
            },
            fail: (err) => {
              console.log('switchTab 失败:', err);
              // 如果 switchTab 也失败，使用 reLaunch
              wx.reLaunch({
                url: '/pages/index/index'
              });
            }
          });
        } else {
          // 如果有上一页，返回上一页
          wx.navigateBack({
            delta: 1,
            success: () => {
              console.log('成功返回上一页');
            },
            fail: (err) => {
              console.log('navigateBack 失败:', err);
              // 如果返回失败，也切换到首页
              wx.switchTab({
                url: '/pages/index/index'
              });
            }
          });
        }
    },
  
    formatDate: function (date) {
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${month}-${day}`;
    },
  
    getDayOfWeek: function (date) {
      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      return days[date.getDay()];
    },
  });
  