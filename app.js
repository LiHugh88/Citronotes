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

  saveRecords: function () {
    try {
      wx.setStorageSync("records", this.globalData.records);
    } catch (e) {
      console.log("保存数据失败", e);
    }
  },
});
