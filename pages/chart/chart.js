// pages/chart/chart.js
Page({
  data: {
    hasData: false,
    chartData: [],
    totalExpense: "0.00",
    averageExpense: "0.00",
    ranking: [],
    currentType: "expense", // 'expense' or 'income'
    currentPeriod: "week", // 'week', 'month', 'year'
    selectedDate: new Date(),
    periodLabel: "", // 比如 '2024年第48周'
    weekNumber: 0,
    typeLabel: "支出",
    totalLabel: "总支出",
    isThisWeek: true,
  },

  onShow: function () {
    console.log("图表页面 onShow");

    // 更新tabBar状态
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1, // 图表页面索引为1
      });
    }

    this.calculateStats();
  },

  // 切换类型：支出/收入
  switchType: function (e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      currentType: type,
      typeLabel: type === "expense" ? "支出" : "收入",
      totalLabel: type === "expense" ? "总支出" : "总收入",
    });
    this.calculateStats();
  },

  // 切换周期：周/月/年
  switchPeriod: function (e) {
    const period = e.currentTarget.dataset.period;
    this.setData({
      currentPeriod: period,
      selectedDate: new Date(), // 切换周期时重置到当前时间
    });
    this.calculateStats();
  },

  // 上一个周期
  prevPeriod: function () {
    const { currentPeriod, selectedDate } = this.data;
    const newDate = new Date(selectedDate);

    if (currentPeriod === "week") {
      newDate.setDate(newDate.getDate() - 7);
    } else if (currentPeriod === "month") {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (currentPeriod === "year") {
      newDate.setFullYear(newDate.getFullYear() - 1);
    }

    this.setData({ selectedDate: newDate });
    this.calculateStats();
  },

  // 下一个周期
  nextPeriod: function () {
    const { currentPeriod, selectedDate } = this.data;
    const newDate = new Date(selectedDate);

    if (currentPeriod === "week") {
      newDate.setDate(newDate.getDate() + 7);
    } else if (currentPeriod === "month") {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (currentPeriod === "year") {
      newDate.setFullYear(newDate.getFullYear() + 1);
    }

    this.setData({ selectedDate: newDate });
    this.calculateStats();
  },

  // 快捷选择本周/上周
  selectWeek: function (e) {
    const type = e.currentTarget.dataset.type;
    const now = new Date();
    if (type === "this") {
      this.setData({ selectedDate: now, currentPeriod: "week" });
    } else if (type === "last") {
      const lastWeek = new Date(now);
      lastWeek.setDate(now.getDate() - 7);
      this.setData({ selectedDate: lastWeek, currentPeriod: "week" });
    }
    this.calculateStats();
  },

  calculateStats: function () {
    const app = getApp();
    const records = app.globalData.records || [];
    const { currentType, currentPeriod, selectedDate } = this.data;

    // 更新是否为本周的标识
    const now = new Date();
    const isThisWeek =
      selectedDate.getFullYear() === now.getFullYear() &&
      selectedDate.getMonth() === now.getMonth() &&
      this.isSameWeek(selectedDate, now);

    this.setData({ isThisWeek });

    // 更新周期文案
    this.updatePeriodLabel(selectedDate, currentPeriod);

    // 1. 根据类型和时间范围过滤记录
    const filteredRecords = records.filter((record) => {
      if (record.type !== currentType) return false;
      if (!record.timestamp) return false;

      const d = new Date(record.timestamp);
      if (currentPeriod === "week") {
        return this.isSameWeek(d, selectedDate);
      } else if (currentPeriod === "month") {
        return (
          d.getFullYear() === selectedDate.getFullYear() &&
          d.getMonth() === selectedDate.getMonth()
        );
      } else if (currentPeriod === "year") {
        return d.getFullYear() === selectedDate.getFullYear();
      }
      return false;
    });

    if (filteredRecords.length === 0) {
      this.setData({
        hasData: false,
        totalExpense: "0.00",
        averageExpense: "0.00",
        chartData: [],
        ranking: [],
      });
      return;
    }

    // 2. 计算总额
    const total = filteredRecords.reduce((sum, r) => sum + r.amount, 0);

    // 3. 计算平均值
    let average = 0;
    if (currentPeriod === "week") average = total / 7;
    else if (currentPeriod === "month") {
      const daysInMonth = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth() + 1,
        0,
      ).getDate();
      average = total / daysInMonth;
    } else if (currentPeriod === "year") average = total / 12;

    // 4. 生成图表数据
    const chartData = this.getChartData(filteredRecords, selectedDate, currentPeriod);

    // 5. 计算排行榜
    const ranking = this.calculateRanking(filteredRecords);

    this.setData({
      hasData: true,
      totalExpense: total.toFixed(2),
      averageExpense: average.toFixed(2),
      chartData: chartData,
      ranking: ranking,
    });
  },

  updatePeriodLabel: function (date, period) {
    let label = "";
    if (period === "week") {
      const weekInfo = this.getWeekNumber(date);
      label = `${weekInfo.year}年第${weekInfo.week}周`;
      this.setData({ weekNumber: weekInfo.week });
    } else if (period === "month") {
      label = `${date.getFullYear()}年${date.getMonth() + 1}月`;
    } else if (period === "year") {
      label = `${date.getFullYear()}年`;
    }
    this.setData({ periodLabel: label });
  },

  isSameWeek: function (d1, d2) {
    const w1 = this.getWeekNumber(d1);
    const w2 = this.getWeekNumber(d2);
    return w1.year === w2.year && w1.week === w2.week;
  },

  getWeekNumber: function (d) {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
    return { year: d.getUTCFullYear(), week: weekNo };
  },

  getChartData: function (records, selectedDate, period) {
    const data = [];
    const color = this.data.currentType === "expense" ? "#FF6B6B" : "#07C160";

    if (period === "week") {
      // 获取这周的周一
      const day = selectedDate.getDay() || 7;
      const monday = new Date(selectedDate);
      monday.setDate(selectedDate.getDate() - day + 1);

      for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const dateStr = `${d.getMonth() + 1}-${d.getDate()}`;
        const dayTotal = records
          .filter((r) => {
            const rd = new Date(r.timestamp);
            return rd.getMonth() === d.getMonth() && rd.getDate() === d.getDate();
          })
          .reduce((sum, r) => sum + r.amount, 0);

        data.push({
          date: dateStr,
          value: dayTotal > 0 ? dayTotal.toFixed(2) : "0",
          height: dayTotal > 0 ? Math.min(dayTotal / 10, 80) + 10 : 5,
          color: color,
        });
      }
    } else if (period === "month") {
      const daysInMonth = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth() + 1,
        0,
      ).getDate();
      for (let i = 1; i <= daysInMonth; i++) {
        const dayTotal = records
          .filter((r) => new Date(r.timestamp).getDate() === i)
          .reduce((sum, r) => sum + r.amount, 0);
        data.push({
          date: `${i}日`,
          value: dayTotal > 0 ? dayTotal.toFixed(2) : "",
          height: dayTotal > 0 ? Math.min(dayTotal / 20, 80) + 10 : 2,
          color: color,
        });
      }
    } else if (period === "year") {
      for (let i = 0; i < 12; i++) {
        const monthTotal = records
          .filter((r) => new Date(r.timestamp).getMonth() === i)
          .reduce((sum, r) => sum + r.amount, 0);
        data.push({
          date: `${i + 1}月`,
          value: monthTotal > 0 ? monthTotal.toFixed(0) : "",
          height: monthTotal > 0 ? Math.min(monthTotal / 100, 80) + 10 : 5,
          color: color,
        });
      }
    }
    return data;
  },

  calculateRanking: function (records) {
    const map = {};
    records.forEach((r) => {
      const name = (r.category && r.category.name) || "未分类";
      map[name] = (map[name] || 0) + r.amount;
    });

    const total = Object.values(map).reduce((a, b) => a + b, 0);
    return Object.entries(map)
      .map(([category, amount]) => ({
        category,
        amount: amount.toFixed(2),
        percentage: ((amount / total) * 100).toFixed(1),
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  },

  goToAddRecord: function () {
    wx.switchTab({
      url: "/pages/add/add",
    });
  },
});
