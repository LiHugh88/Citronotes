// pages/discover/discover.js
Page({
  data: {
    features: [
      {
        icon: "📋",
        title: "明细页",
        desc: "按月查看所有账单明细",
        tips: [
          { emoji: "👈", text: "左滑账单可快速删除" },
          { emoji: "✏️", text: "点击账单可直接修改" },
          { emoji: "📅", text: "支持切换年月筛选记录" },
        ]
      },
      {
        icon: "📊",
        title: "图表页",
        desc: "多维度图表分析收支",
        tips: [
          { emoji: "📈", text: "月度折线图查看趋势" },
          { emoji: "🏆", text: "支出/收入排行榜（全量显示）" },
          { emoji: "⚡", text: "快捷切换本周/本月/本年" },
        ]
      },
      {
        icon: "✍️",
        title: "记账页",
        desc: "快速记录每一笔收支",
        tips: [
          { emoji: "🏷️", text: "丰富的分类和图标" },
          { emoji: "📆", text: "支持选择日期补记账" },
          { emoji: "🔄", text: "支出/收入一键切换" },
        ]
      },
      {
        icon: "⚙️",
        title: "设置",
        desc: "个性化你的记账体验",
        tips: [
          { emoji: "🔔", text: "记账提醒：每日未记账自动提醒" },
          { emoji: "🌙", text: "深色模式：全局深色主题切换" },
          { emoji: "🔒", text: "隐私设置：隐藏所有金额显示" },
        ]
      },
      {
        icon: "🔧",
        title: "更多功能",
        desc: "持续优化中，敬请期待",
        tips: [
          { emoji: "💰", text: "预算管理" },
          { emoji: "📤", text: "数据导出" },
          { emoji: "💾", text: "数据备份" },
        ]
      }
    ],
    isDarkMode: false,
  },

  onShow: function () {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 3,
      });
    }

    // 同步深色模式状态
    const app = getApp();
    const globalSettings = app.globalData.settings || {};
    const isDark = !!globalSettings.darkMode;
    if (isDark !== this.data.isDarkMode) {
      this.setData({ isDarkMode: isDark });
    }
  },

  goToAddRecord: function () {
    wx.switchTab({
      url: "/pages/add/add",
    });
  }
});
