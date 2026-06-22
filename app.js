// app.js
App({
  globalData: {
    userInfo: null,
    records: [], // 初始为空数组
    budget: 600,
    currentMonth: "12月",
    settings: {
      notification: true,
      darkMode: false,
      privacy: true,
    },
  },

  onLaunch: function () {
    this.loadLocalData();
    this.loadSettings();
  },

  onShow: function () {
    this.checkDailyReminder();
  },

  // 加载设置
  loadSettings: function () {
    try {
      const settings = wx.getStorageSync('app_settings');
      if (settings) {
        this.globalData.settings = { ...this.globalData.settings, ...settings };
      }
    } catch (e) {
      console.log('读取设置失败', e);
    }
  },

  // 保存设置
  saveSettings: function () {
    try {
      wx.setStorageSync('app_settings', this.globalData.settings);
    } catch (e) {
      console.log('保存设置失败', e);
    }
  },

  // 检查每日记账提醒
  checkDailyReminder: function () {
    const settings = this.globalData.settings;
    if (!settings || !settings.notification) return;

    const records = this.globalData.records || [];
    const today = new Date();
    const todayStr = `${today.getMonth() + 1}-${today.getDate()}`;

    // 检查今天是否有记账
    const hasTodayRecord = records.some(r => {
      if (r.date) {
        const [m, d] = r.date.split('-');
        return `${parseInt(m)}-${parseInt(d)}` === todayStr;
      }
      return false;
    });

    if (hasTodayRecord) return;

    // 检查今天是否已经提醒过
    const lastReminderDate = wx.getStorageSync('last_reminder_date');
    if (lastReminderDate === todayStr) return;

    // 显示提醒
    wx.showModal({
      title: '记账提醒',
      content: '今天还没有记账哦，记得记录每一笔收支～',
      confirmText: '去记账',
      cancelText: '知道了',
      success: (res) => {
        if (res.confirm) {
          wx.switchTab({ url: '/pages/add/add' });
        }
      }
    });

    // 记录本次提醒日期
    try {
      wx.setStorageSync('last_reminder_date', todayStr);
    } catch (e) {}
  },

  loadLocalData: function () {
    try {
      const records = wx.getStorageSync("records");
      if (records && records.length > 0) {
        this.globalData.records = records;
      }
    } catch (e) {
      console.log("读取本地数据失败", e);
    }

    try {
      const budget = wx.getStorageSync("budget");
      if (budget && !isNaN(parseFloat(budget))) {
        this.globalData.budget = parseFloat(budget);
      }
    } catch (e) {
      console.log("读取预算失败", e);
    }
  },

  // 监听事件
  onEvent: function (name, callback) {
    if (!this.events) this.events = {};
    if (!this.events[name]) this.events[name] = [];
    this.events[name].push(callback);
  },

  // 移除事件监听
  offEvent: function (name, callback) {
    if (this.events && this.events[name]) {
      this.events[name] = this.events[name].filter((cb) => cb !== callback);
    }
  },

  // 触发事件
  emitEvent: function (name, data) {
    if (this.events && this.events[name]) {
      this.events[name].forEach((cb) => cb(data));
    }
  },

  saveRecords: function () {
    try {
      wx.setStorageSync("records", this.globalData.records);
    } catch (e) {
      console.log("保存数据失败", e);
    }
  },
});
