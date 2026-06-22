// pages/add/add.js
Page({
    data: {
      isEdit: false,
      editId: null,
      type: "expense",
      amount: "",
      selectedCategory: "food",
      remark: "",
      selectedDate: "", // yyyy-mm-dd
      displayDate: "今天",
      categories: [
        // ... (保持分类列表不变)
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
      isDarkMode: false,
    },
  
    onLoad: function (options) {
      this.loadCustomCategories();
      this.checkEditMode();
    },

    loadCustomCategories: function () {
      try {
        const stored = wx.getStorageSync('customCategories');
        if (stored && stored.length > 0) {
          const currentCategories = this.data.categories;
          // 过滤掉已有的自定义分类，避免重复
          const baseCategories = currentCategories.filter(c => !c.id.startsWith('custom_'));
          this.setData({
            categories: [...baseCategories, ...stored]
          });
        }
      } catch (e) {}
    },

    onShow: function () {
      // 同步深色模式状态
      const app = getApp();
      const globalSettings = app.globalData.settings || {};
      const isDark = !!globalSettings.darkMode;
      if (isDark !== this.data.isDarkMode) {
        this.setData({ isDarkMode: isDark });
      }

      this.loadCustomCategories();
      this.checkEditMode();
    },

    checkEditMode: function () {
      const app = getApp();
      if (app.globalData.editingRecord) {
        const record = app.globalData.editingRecord;
        // 清除全局变量，防止下次进入还是编辑模式
        app.globalData.editingRecord = null;

        const display = this.data.categories.filter(
          (item) => item.type === record.type
        );

        // 处理编辑时的日期回显
        let sDate = "";
        let dDate = "";
        if (record.timestamp) {
          const dateObj = new Date(record.timestamp);
          sDate = this.formatFullDate(dateObj);
          dDate = this.getRelativeDateLabel(sDate);
        } else {
          const now = new Date();
          sDate = this.formatFullDate(now);
          dDate = "今天";
        }

        this.setData({
          isEdit: true,
          editId: record.id,
          type: record.type,
          amount: record.amount.toString(),
          selectedCategory: record.category.id,
          remark: record.remark,
          selectedDate: sDate,
          displayDate: dDate,
          displayCategories: display
        });
      } else if (!this.data.isEdit) {
        // 如果不是编辑模式且之前也不是编辑模式，则初始化
        this.resetForm();
      }
    },

    resetForm: function () {
      const display = this.data.categories.filter(
        (item) => item.type === "expense"
      );
      const now = new Date();
      const todayStr = this.formatFullDate(now);
      this.setData({
        isEdit: false,
        editId: null,
        type: "expense",
        amount: "",
        selectedCategory: "food",
        remark: "",
        selectedDate: todayStr,
        displayDate: "今天",
        displayCategories: display
      });
    },

    onDateChange: function (e) {
      const date = e.detail.value;
      this.setData({
        selectedDate: date,
        displayDate: this.getRelativeDateLabel(date)
      });
    },

    getRelativeDateLabel: function (dateStr) {
      const now = new Date();
      const today = this.formatFullDate(now);
      
      const yesterdayObj = new Date(now);
      yesterdayObj.setDate(now.getDate() - 1);
      const yesterday = this.formatFullDate(yesterdayObj);

      if (dateStr === today) return "今天";
      if (dateStr === yesterday) return "昨天";
      
      // 其他日期显示 MM月DD日
      const parts = dateStr.split("-");
      return `${parseInt(parts[1])}月${parseInt(parts[2])}日`;
    },

    formatFullDate: function (date) {
      const y = date.getFullYear();
      const m = date.getMonth() + 1;
      const d = date.getDate();
      return `${y}-${m < 10 ? '0' + m : m}-${d < 10 ? '0' + d : d}`;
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
        const { type, amount, selectedCategory, remark, isEdit, editId, selectedDate } = this.data;
      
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
      
        const app = getApp();
        if (!app.globalData.records) {
          app.globalData.records = [];
        }

        // 解析选择的日期
        const dateObj = new Date(selectedDate.replace(/-/g, '/'));
        const dateStr = this.formatDate(dateObj);
        const dayStr = this.getDayOfWeek(dateObj);
        const timestamp = dateObj.getTime();

        if (isEdit && editId) {
          // 编辑模式：找到原记录并更新
          const index = app.globalData.records.findIndex(r => r.id === editId);
          if (index !== -1) {
            const oldRecord = app.globalData.records[index];
            app.globalData.records[index] = {
              ...oldRecord,
              type: type,
              amount: parseFloat(amount),
              category: {
                id: category.id,
                name: category.name,
                emoji: category.emoji,
              },
              remark: remark,
              date: dateStr,
              day: dayStr,
              timestamp: timestamp // 更新为选择日期的时间戳
            };
          }
        } else {
          // 新增模式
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
            date: dateStr,
            day: dayStr,
            timestamp: timestamp,
          };
          app.globalData.records.unshift(record);
          
          // 重新按时间排序，防止补记的账单位置不对
          app.globalData.records.sort((a, b) => b.timestamp - a.timestamp);
        }
      
        // 保存到本地存储
        try {
          wx.setStorageSync("records", app.globalData.records);
        } catch (e) {
          console.error("保存记录失败:", e);
        }

        // 重置表单状态，防止下次进入还是编辑
        this.resetForm();
      
        // 显示成功提示
        wx.showToast({
          title: isEdit ? "修改成功" : "记录成功",
          icon: "success",
          duration: 1500,
          success: () => {
            setTimeout(() => {
              // 触发数据更新事件，通知首页刷新
              if (app.emitEvent) {
                app.emitEvent("recordAdded", null);
              }

              // 返回到明细页面
              wx.switchTab({
                url: '/pages/index/index'
              });
            }, 1500);
          }
        });
    },
  
    goBack: function () {
      console.log('点击了取消按钮');
      // 如果是编辑模式，退出前重置状态
      if (this.data.isEdit) {
        this.resetForm();
      }
      
      // 获取当前页面栈
      const pages = getCurrentPages();
      
      // 如果是第一个页面（通过 switchTab 进入）
      if (pages.length <= 1) {
        wx.switchTab({
          url: '/pages/index/index'
        });
      } else {
        wx.navigateBack({
          delta: 1,
          fail: () => {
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
  