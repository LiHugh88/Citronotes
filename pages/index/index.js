// pages/index/index.js
Page({
  data: {
    bills: [],
    currentYear: new Date().getFullYear(),
    currentMonth: '',
    totalExpense: '0.00',
    totalIncome: '0.00'
  },

  onLoad: function() {
    this.setData({
      currentMonth: this.getCurrentMonth()
    });
    this.loadRecords();
  },

  onShow: function() {
    this.loadRecords();
    const app = getApp();
    this.setData({ recordBtnStyle: app.globalData.recordBtnStyle || '' });
  },

  loadRecords: function() {
    const app = getApp();
    const records = app.globalData.records || [];
    
    let totalExpense = 0;
    let totalIncome = 0;
    
    records.forEach(record => {
      if (record.type === 'expense') {
        totalExpense += record.amount;
      } else if (record.type === 'income') {
        totalIncome += record.amount;
      }
    });
    
    const bills = this.formatBills(records);
    
    this.setData({
      bills: bills,
      totalExpense: totalExpense.toFixed(2),
      totalIncome: totalIncome.toFixed(2)
    });
  },

  formatBills: function(records) {
    if (!records || records.length === 0) {
      return [];
    }
    
    const grouped = {};
    records.forEach(record => {
      const date = record.date;
      if (!grouped[date]) {
        grouped[date] = {
          date: this.formatDisplayDate(date),
          day: record.day,
          items: []
        };
      }
      
      grouped[date].items.push({
        amount: record.amount,
        type: record.type,
        category: record.category,
        remark: record.remark,
        timestamp: record.timestamp
      });
    });
    
    return Object.values(grouped)
      .map(group => ({
        ...group,
        total: group.items.reduce((sum, item) => sum + (item.type === 'expense' ? item.amount : 0), 0).toFixed(2)
      }))
      .sort((a, b) => {
        const dateA = this.parseDate(a.date);
        const dateB = this.parseDate(b.date);
        return dateB - dateA;
      });
  },

  formatDisplayDate: function(dateStr) {
    if (!dateStr) return '';
    const [month, day] = dateStr.split('-');
    return `${parseInt(month)}月${parseInt(day)}日`;
  },

  parseDate: function(displayDate) {
    const match = displayDate.match(/(\d+)月(\d+)日/);
    if (!match) return new Date();
    const month = parseInt(match[1]) - 1;
    const day = parseInt(match[2]);
    return new Date(new Date().getFullYear(), month, day);
  },

  getCurrentMonth: function() {
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const now = new Date();
    return months[now.getMonth()];
  },

  goToAddRecord: function() {
    // 跳转到记账页的添加页面
    wx.navigateTo({
      url: '/pages/record/add'
    });
  }
});