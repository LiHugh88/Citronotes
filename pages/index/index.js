// pages/index/index.js
Page({
  data: {
    bills: [],
    currentYear: new Date().getFullYear(),
    currentMonth: "",
    totalExpense: "0.00",
    totalIncome: "0.00",
    selectedYear: new Date().getFullYear(),
    selectedMonthNumber: new Date().getMonth() + 1,
    pickerValue: "",
    startX: 0,
    startY: 0,
    isSwiping: false,
    isPrivacyMode: false,
    isDarkMode: false,
    isLoggedIn: false,
  },

  onLoad: function () {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    this.setData({
      selectedYear: y,
      selectedMonthNumber: m,
      currentYear: y,
      currentMonth: `${m}月`,
      pickerValue: this.composePickerValue(y, m),
    });

    // 监听记账事件
    const app = getApp();
    this.onRecordChange = () => {
      this.loadRecords();
    };
    if (app.onEvent) {
      app.onEvent("recordAdded", this.onRecordChange);
    }

    this.checkLoginStatus();
  },

  onUnload: function () {
    const app = getApp();
    if (app.offEvent && this.onRecordChange) {
      app.offEvent("recordAdded", this.onRecordChange);
    }
  },

  onShow: function () {
    console.log('明细页面 onShow');
    
    // 更新tabBar状态 - 这是关键代码！
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0  // index页面是第1个tab，索引为0
      });
    }

    // 同步设置状态
    const app = getApp();
    const globalSettings = app.globalData.settings || {};
    const isPrivacy = globalSettings.privacy !== false;
    const isDark = !!globalSettings.darkMode;
    if (isPrivacy !== this.data.isPrivacyMode || isDark !== this.data.isDarkMode) {
      this.setData({ isPrivacyMode: isPrivacy, isDarkMode: isDark });
    }

    this.checkLoginStatus();
  },

  checkLoginStatus: function () {
    const app = getApp();
    // 先从全局或本地读取登录信息
    let userInfo = app.globalData.userInfo;
    if (!userInfo) {
      try {
        userInfo = wx.getStorageSync('userInfo');
      } catch (e) {}
    }

    if (!userInfo) {
      // 未登录：清空数据，显示登录提示
      this.setData({
        isLoggedIn: false,
        bills: [],
        totalExpense: '0.00',
        totalIncome: '0.00',
      });
      return;
    }

    // 有登录信息，检查 session 是否有效
    wx.checkSession({
      success: () => {
        // session 有效，恢复登录状态并加载数据
        app.globalData.userInfo = userInfo;
        this.setData({ isLoggedIn: true });
        this.loadRecords();
      },
      fail: () => {
        // session 过期，视为未登录
        this.setData({
          isLoggedIn: false,
          bills: [],
          totalExpense: '0.00',
          totalIncome: '0.00',
        });
      },
    });
  },

  loadRecords: function () {
    // 未登录状态下不加载数据
    if (!this.data.isLoggedIn) return;

    const app = getApp();
    // 优先从全局数据读取，若为空则尝试从本地存储兜底
    let records = app.globalData.records || [];
    if (records.length === 0) {
      try {
        const stored = wx.getStorageSync('records');
        if (stored && stored.length > 0) {
          records = stored;
          app.globalData.records = stored;
        }
      } catch (e) {}
    }

    // 兼容旧数据：确保每条记录都有唯一的id
    let needSave = false;
    records.forEach((record) => {
      if (!record.id) {
        record.id = record.timestamp ? record.timestamp + Math.floor(Math.random() * 10000) : Date.now() + Math.floor(Math.random() * 10000);
        needSave = true;
      }
    });
    if (needSave) {
      wx.setStorageSync('records', records);
    }

    // 根据选中的年和月过滤记录
    const filtered = records.filter((record) => {
      if (record.timestamp) {
        const d = new Date(record.timestamp);
        return (
          d.getFullYear() === this.data.selectedYear &&
          d.getMonth() + 1 === this.data.selectedMonthNumber
        );
      }
      // 如果没有timestamp，尝试从date字段解析 (MM-DD)
      if (record.date) {
        const [m] = record.date.split("-");
        return parseInt(m) === this.data.selectedMonthNumber;
      }
      return false;
    });

    let totalExpense = 0;
    let totalIncome = 0;

    filtered.forEach((record) => {
      if (record.type === "expense") {
        totalExpense += record.amount;
      } else if (record.type === "income") {
        totalIncome += record.amount;
      }
    });

    const isPrivacy = this.data.isPrivacyMode;
    const bills = this.formatBills(filtered, isPrivacy);

    this.setData({
      bills: bills,
      totalExpense: isPrivacy ? '***' : totalExpense.toFixed(2),
      totalIncome: isPrivacy ? '***' : totalIncome.toFixed(2),
    });
  },

  formatBills: function (records, isPrivacy) {
    if (!records || records.length === 0) {
      return [];
    }

    const grouped = {};
    records.forEach((record) => {
      const date = record.date;
      if (!grouped[date]) {
        grouped[date] = {
          date: this.formatDisplayDate(date),
          day: record.day,
          items: [],
        };
      }

      grouped[date].items.push({
        id: record.id,
        amount: record.amount,
        amountAbs: isPrivacy ? '***' : Math.abs(record.amount).toFixed(2),
        sign: record.type === "income" ? "+" : "-",
        itemClass: record.type === "income" ? "income-amount" : "",
        type: record.type,
        category: record.category,
        remark: record.remark,
        timestamp: record.timestamp,
        x: 0, // 初始偏移量
      });
    });

    return Object.values(grouped)
      .map((group) => ({
        ...group,
        total: isPrivacy ? '***' : group.items
          .reduce(
            (sum, item) => sum + (item.type === "expense" ? item.amount : 0),
            0,
          )
          .toFixed(2),
      }))
      .sort((a, b) => {
        const dateA = this.parseDate(a.date);
        const dateB = this.parseDate(b.date);
        return dateB - dateA;
      });
  },

  formatDisplayDate: function (dateStr) {
    if (!dateStr) return "";
    const [month, day] = dateStr.split("-");
    return `${parseInt(month)}月${parseInt(day)}日`;
  },

  parseDate: function (displayDate) {
    const match = displayDate.match(/(\d+)月(\d+)日/);
    if (!match) return new Date();
    const month = parseInt(match[1]) - 1;
    const day = parseInt(match[2]);
    return new Date(this.data.selectedYear, month, day);
  },

  getCurrentMonth: function () {
    const months = [
      "1月",
      "2月",
      "3月",
      "4月",
      "5月",
      "6月",
      "7月",
      "8月",
      "9月",
      "10月",
      "11月",
      "12月",
    ];
    const now = new Date();
    return months[now.getMonth()];
  },

  onMonthDateChange: function (e) {
    const value = e.detail.value;
    const parts = value.split("-");
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    this.applyYearMonth(y, m);
  },

  prevMonth: function () {
    let y = this.data.selectedYear;
    let m = this.data.selectedMonthNumber - 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    this.applyYearMonth(y, m);
  },

  nextMonth: function () {
    let y = this.data.selectedYear;
    let m = this.data.selectedMonthNumber + 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    this.applyYearMonth(y, m);
  },

  prevYear: function () {
    const y = this.data.selectedYear - 1;
    this.applyYearMonth(y, this.data.selectedMonthNumber);
  },

  nextYear: function () {
    const y = this.data.selectedYear + 1;
    this.applyYearMonth(y, this.data.selectedMonthNumber);
  },

  applyYearMonth: function (y, m) {
    this.setData({
      selectedYear: y,
      selectedMonthNumber: m,
      currentYear: y,
      currentMonth: `${m}月`,
      pickerValue: this.composePickerValue(y, m),
    });
    this.loadRecords();
  },

  composePickerValue: function (y, m) {
    const mm = m < 10 ? `0${m}` : `${m}`;
    return `${y}-${mm}`;
  },

  goToAddRecord: function () {
    // 跳转到记账页的添加页面
    wx.switchTab({
      url: "/pages/add/add",
    });
  },

  goToMine: function () {
    wx.switchTab({
      url: "/pages/mine/mine",
    });
  },

  editRecord: function (e) {
    // 如果当前有正在滑动的项，先关闭它，不进行跳转
    if (this.data.isSwiping) return;

    const id = e.currentTarget.dataset.id;
    const app = getApp();
    const record = app.globalData.records.find((r) => r.id === id);

    if (record) {
      // 检查该项是否处于展开状态，如果是，则点击为收起
      const bills = this.data.bills;
      let isExpanded = false;
      bills.forEach(day => {
        day.items.forEach(item => {
          if (item.id === id && item.x < 0) {
            isExpanded = true;
            item.x = 0;
          }
        });
      });

      if (isExpanded) {
        this.setData({ bills });
        return;
      }

      // 将要编辑的记录存储在全局，以便 add 页面读取
      app.globalData.editingRecord = record;
      // 跳转到 add 页面
      wx.switchTab({
        url: "/pages/add/add",
      });
    }
  },

  // 手势开始
  touchStart: function (e) {
    if (e.touches.length === 1) {
      this.setData({
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        isSwiping: false
      });
    }
  },

  // 手势移动
  touchMove: function (e) {
    if (e.touches.length === 1) {
      const moveX = e.touches[0].clientX;
      const moveY = e.touches[0].clientY;
      const disX = this.data.startX - moveX;
      const disY = this.data.startY - moveY;
      
      // 如果垂直滑动距离大于水平滑动，认为是上下滚动，不触发左滑
      if (Math.abs(disY) > Math.abs(disX)) return;

      const id = e.currentTarget.dataset.id;
      const bills = this.data.bills;
      const deleteBtnWidth = 140; // 与 wxss 中一致

      bills.forEach(day => {
        day.items.forEach(item => {
          if (item.id === id) {
            let x = -disX;
            if (x > 0) x = 0; // 不允许右滑
            if (x < -deleteBtnWidth) x = -deleteBtnWidth; // 最大左滑距离
            item.x = x;
          } else {
            item.x = 0; // 其他项收起
          }
        });
      });

      this.setData({ 
        bills,
        isSwiping: Math.abs(disX) > 10 // 认为正在滑动
      });
    }
  },

  // 手势结束
  touchEnd: function (e) {
    const id = e.currentTarget.dataset.id;
    const bills = this.data.bills;
    const deleteBtnWidth = 140;

    bills.forEach(day => {
      day.items.forEach(item => {
        if (item.id === id) {
          if (item.x < -deleteBtnWidth / 2) {
            item.x = -deleteBtnWidth;
          } else {
            item.x = 0;
          }
        }
      });
    });

    this.setData({ bills });
    
    // 延迟重置滑动状态，确保不会立即触发点击
    setTimeout(() => {
      this.setData({ isSwiping: false });
    }, 100);
  },

  onLongPressRecord: function (e) {
    // 移除长按，改用左滑
  },

  confirmDelete: function (e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: "提示",
      content: "确定要删除这笔记录吗？",
      confirmColor: "#FF6B6B",
      success: (res) => {
        if (res.confirm) {
          this.deleteRecord(id);
        } else {
          // 如果取消删除，收起滑动
          const bills = this.data.bills;
          bills.forEach(day => {
            day.items.forEach(item => {
              if (item.id === id) item.x = 0;
            });
          });
          this.setData({ bills });
        }
      },
    });
  },

  deleteRecord: function (id) {
    const app = getApp();
    const index = app.globalData.records.findIndex((r) => r.id === id);

    if (index !== -1) {
      app.globalData.records.splice(index, 1);
      // 同步到本地
      wx.setStorageSync("records", app.globalData.records);
      // 刷新当前页面
      this.loadRecords();
      // 通知其他页面
      if (app.emitEvent) {
        app.emitEvent("recordAdded", null);
      }
      wx.showToast({
        title: "删除成功",
        icon: "success",
      });
    }
  },
});
