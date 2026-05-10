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
    this.loadRecords();
  },

  onShow: function () {
    console.log('明细页面 onShow');
    
    // 更新tabBar状态 - 这是关键代码！
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0  // index页面是第1个tab，索引为0
      });
    }

    this.loadRecords();
  },

  loadRecords: function () {
    const app = getApp();
    const records = app.globalData.records || [];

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

    const bills = this.formatBills(filtered);

    this.setData({
      bills: bills,
      totalExpense: totalExpense.toFixed(2),
      totalIncome: totalIncome.toFixed(2),
    });
  },

  formatBills: function (records) {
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
        amount: record.amount,
        amountAbs: Math.abs(record.amount).toFixed(2),
        sign: record.type === "income" ? "+" : "-",
        itemClass: record.type === "income" ? "income-amount" : "",
        type: record.type,
        category: record.category,
        remark: record.remark,
        timestamp: record.timestamp,
      });
    });

    return Object.values(grouped)
      .map((group) => ({
        ...group,
        total: group.items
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
});
