// pages/category/category.js
Page({
  data: {
    categories: [],
    customCategories: [],
    activeTab: 'expense', // 'expense' | 'income'
    showAddPopup: false,
    newName: '',
    newEmoji: '',
    emojiList: ['🍔','🍜','🍰','☕','🍺','🛍️','👕','💄','🏠','🚗','🚌','🚲','📱','💻','📷','🎮','📚','🎁','💊','🏥','✈️','🎬','🏋️','🎵','🍎','🥦','🍫','🍦','🐶','🐱','🌸','☀️','🌙','⭐','🔥','❤️','💰','💵','💎','📝','📌','🔔','🎉','🏆','🎯','🚀','🌈','🍀','🎨','🎭'],
  },

  onLoad: function () {
    this.loadCategories();
  },

  onShow: function () {
    this.loadCategories();
  },

  loadCategories: function () {
    const app = getApp();
    // 预设分类
    const defaultCategories = [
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
      { id: "salary", name: "工资", emoji: "💰", type: "income" },
      { id: "bonus", name: "奖金", emoji: "🎉", type: "income" },
      { id: "investment", name: "投资", emoji: "📈", type: "income" },
      { id: "partTime", name: "兼职", emoji: "💼", type: "income" },
      { id: "giftIncome", name: "礼金", emoji: "🧧", type: "income" },
    ];

    // 从本地读取自定义分类
    let customCategories = [];
    try {
      const stored = wx.getStorageSync('customCategories');
      if (stored && stored.length > 0) {
        customCategories = stored;
      }
    } catch (e) {}

    // 合并预设和自定义分类，并标记是否自定义
    const allCategories = [
      ...defaultCategories.map(c => ({ ...c, isCustom: false })),
      ...customCategories.map(c => ({ ...c, isCustom: true })),
    ];

    this.setData({
      categories: allCategories,
      customCategories: customCategories,
    });
  },

  switchTab: function (e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ activeTab: type });
  },

  showAddPopup: function () {
    this.setData({ showAddPopup: true, newName: '', newEmoji: '' });
  },

  hideAddPopup: function () {
    this.setData({ showAddPopup: false });
  },

  onNameInput: function (e) {
    this.setData({ newName: e.detail.value });
  },

  onEmojiInput: function (e) {
    this.setData({ newEmoji: e.detail.value });
  },

  selectEmoji: function (e) {
    const emoji = e.currentTarget.dataset.emoji;
    this.setData({ newEmoji: emoji });
  },

  confirmAdd: function () {
    const { newName, newEmoji, activeTab, customCategories } = this.data;
    if (!newName.trim()) {
      wx.showToast({ title: '请输入分类名称', icon: 'none' });
      return;
    }
    if (!newEmoji.trim()) {
      wx.showToast({ title: '请输入分类图标', icon: 'none' });
      return;
    }

    const newCategory = {
      id: 'custom_' + Date.now(),
      name: newName.trim(),
      emoji: newEmoji.trim(),
      type: activeTab,
    };

    const updated = [...customCategories, newCategory];
    this.setData({ customCategories: updated });

    try {
      wx.setStorageSync('customCategories', updated);
    } catch (e) {}

    // 同步到全局
    const app = getApp();
    if (app.globalData.customCategories) {
      app.globalData.customCategories = updated;
    }

    this.loadCategories();
    this.hideAddPopup();
    wx.showToast({ title: '添加成功', icon: 'success' });
  },

  deleteCategory: function (e) {
    const id = e.currentTarget.dataset.id;
    const { customCategories } = this.data;

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个分类吗？',
      confirmColor: '#FF6B6B',
      success: (res) => {
        if (res.confirm) {
          const updated = customCategories.filter(c => c.id !== id);
          this.setData({ customCategories: updated });

          try {
            wx.setStorageSync('customCategories', updated);
          } catch (e) {}

          this.loadCategories();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  goBack: function () {
    wx.navigateBack();
  },
});
