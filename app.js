// app.js
App({
  globalData: {
    userInfo: null,
    records: [], // 初始为空数组
    budget: 600,
    currentMonth: '12月'
  },
  
  onLaunch: function() {
    this.loadLocalData();
    // 检测基础库版本，决定是否使用 position:fixed
    try {
      const sys = wx.getSystemInfoSync();
      const sdk = sys.SDKVersion || '0.0.0';
      const supportFixed = this._compareVersion(sdk, '2.6.0') >= 0;
      this.globalData.supportFixed = supportFixed;

      if (!supportFixed) {
        // 计算绝对定位的 top/left(px) 以模拟固定按钮（使用 rpx->px 转换）
        const windowWidth = sys.windowWidth; // px
        const windowHeight = sys.windowHeight; // px
        const rpxToPx = (rpx) => (rpx * windowWidth) / 750;
        const btnPx = rpxToPx(140);
        const marginPx = rpxToPx(60);
        const top = Math.max(0, Math.round(windowHeight - btnPx - marginPx));
        const left = Math.max(0, Math.round(windowWidth - btnPx - marginPx));
        this.globalData.recordBtnStyle = `position:absolute; top:${top}px; left:${left}px;`;
      } else {
        this.globalData.recordBtnStyle = '';
      }
    } catch (e) {
      console.warn('检测 SDK 版本失败，使用默认固定样式', e);
      this.globalData.supportFixed = true;
      this.globalData.recordBtnStyle = '';
    }
  },
  
  loadLocalData: function() {
    try {
      const records = wx.getStorageSync('records');
      if (records && records.length > 0) {
        this.globalData.records = records;
      }
    } catch (e) {
      console.log('读取本地数据失败', e);
    }
  },
  
  saveRecords: function() {
    try {
      wx.setStorageSync('records', this.globalData.records);
    } catch (e) {
      console.log('保存数据失败', e);
    }
  }

  ,
  // 语义化版本比较：返回 1(>a)、0(=)、-1(<a)
  _compareVersion: function(v1, v2) {
    const toNum = v => v.split('.').map(n => parseInt(n, 10));
    const a = toNum(v1);
    const b = toNum(v2);
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) {
      const ai = a[i] || 0;
      const bi = b[i] || 0;
      if (ai > bi) return 1;
      if (ai < bi) return -1;
    }
    return 0;
  }
});