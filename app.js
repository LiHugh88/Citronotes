// app.js
App({
  globalData: {
    userInfo: null,
    records: [], // 初始为空数组
    budget: 600,
    currentMonth: "12月",
  },

  onLaunch: function () {
    this.loadLocalData();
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
