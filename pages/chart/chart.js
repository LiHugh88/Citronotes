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
    selectedDate: Date.now(),
    periodLabel: "", // 比如 '2024年第48周'
    weekNumber: 0,
    typeLabel: "支出",
    totalLabel: "总支出",
    isThisWeek: true,
    isThisMonth: true,
    isThisYear: true,
    canvasStyle: "",
    isPrivacyMode: false,
    isDarkMode: false,
    // 分类明细弹窗
    showDetailPopup: false,
    detailCategory: '',
    detailEmoji: '',
    detailRecords: [],
    detailSortBy: 'amount', // 'amount' | 'time'
    detailTotal: '0.00',
  },

  onLoad: function () {
    // 监听记账事件
    const app = getApp();
    this.onRecordChange = () => {
      this.calculateStats();
    };
    if (app.onEvent) {
      app.onEvent("recordAdded", this.onRecordChange);
    }
  },

  onUnload: function () {
    const app = getApp();
    if (app.offEvent && this.onRecordChange) {
      app.offEvent("recordAdded", this.onRecordChange);
    }
  },

  onShow: function () {
    console.log("图表页面 onShow");

    // 更新tabBar状态
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1, // 图表页面索引为1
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
      selectedDate: Date.now(), // 切换周期时重置到当前时间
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

    this.setData({ selectedDate: newDate.getTime() });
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

    this.setData({ selectedDate: newDate.getTime() });
    this.calculateStats();
  },

  // 快捷选择本周/上周
  selectWeek: function (e) {
    const type = e.currentTarget.dataset.type;
    const now = new Date();
    if (type === "this") {
      this.setData({ selectedDate: now.getTime(), currentPeriod: "week" });
    } else if (type === "last") {
      const lastWeek = new Date(now);
      lastWeek.setDate(now.getDate() - 7);
      this.setData({ selectedDate: lastWeek.getTime(), currentPeriod: "week" });
    }
    this.calculateStats();
  },

  // 快捷选择本月/上月
  selectMonth: function (e) {
    const type = e.currentTarget.dataset.type;
    const now = new Date();
    if (type === "this") {
      this.setData({ selectedDate: now.getTime(), currentPeriod: "month" });
    } else if (type === "last") {
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      this.setData({ selectedDate: lastMonth.getTime(), currentPeriod: "month" });
    }
    this.calculateStats();
  },

  // 快捷选择本年/上年
  selectYear: function (e) {
    const type = e.currentTarget.dataset.type;
    const now = new Date();
    if (type === "this") {
      this.setData({ selectedDate: now.getTime(), currentPeriod: "year" });
    } else if (type === "last") {
      const lastYear = new Date(now.getFullYear() - 1, 0, 1);
      this.setData({ selectedDate: lastYear.getTime(), currentPeriod: "year" });
    }
    this.calculateStats();
  },

  calculateStats: function () {
    const app = getApp();
    // 只有在登录状态下才加载记录，否则返回空数组
    const records = app.globalData.userInfo ? (app.globalData.records || []) : [];
    const { currentType, currentPeriod } = this.data;
    // selectedDate 存储为时间戳，使用时转为 Date 对象
    const selectedDate = new Date(this.data.selectedDate);

    // 更新是否为本周的标识
    const now = new Date();
    const isThisWeek =
      selectedDate.getFullYear() === now.getFullYear() &&
      selectedDate.getMonth() === now.getMonth() &&
      this.isSameWeek(selectedDate, now);

    const isThisMonth =
      selectedDate.getFullYear() === now.getFullYear() &&
      selectedDate.getMonth() === now.getMonth();

    const isThisYear =
      selectedDate.getFullYear() === now.getFullYear();

    this.setData({ isThisWeek, isThisMonth, isThisYear });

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

    const isPrivacy = this.data.isPrivacyMode;

    this.setData({
      hasData: true,
      totalExpense: isPrivacy ? '***' : total.toFixed(2),
      averageExpense: isPrivacy ? '***' : average.toFixed(2),
      chartData: isPrivacy ? chartData.map(d => ({ ...d, value: d.rawValue > 0 ? '***' : '' })) : chartData,
      ranking: isPrivacy ? ranking.map(r => ({ ...r, amount: '***' })) : ranking,
    });

    // 月度视图绘制折线图
    if (currentPeriod === "month") {
      setTimeout(() => {
        this.drawLineChart();
      }, 300);
    }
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
    const color = this.data.currentType === "expense" ? "#FF6B6B" : "#FF8E8E";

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
      const showDateDays = [1, 5, 10, 14, 18, 22, 27, 31];
      for (let i = 1; i <= daysInMonth; i++) {
        const dayTotal = records
          .filter((r) => {
            const rd = new Date(r.timestamp);
            return rd.getFullYear() === selectedDate.getFullYear() &&
                   rd.getMonth() === selectedDate.getMonth() &&
                   rd.getDate() === i;
          })
          .reduce((sum, r) => sum + r.amount, 0);
        data.push({
          date: `${i}`,
          value: dayTotal > 0 ? dayTotal.toFixed(2) : "",
          rawValue: dayTotal,
          showDate: showDateDays.includes(i),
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

  drawLineChart: function () {
    const chartData = this.data.chartData;
    if (!chartData || chartData.length === 0) return;

    const sysInfo = wx.getSystemInfoSync();
    // 计算画布显示尺寸（px）
    const canvasW = sysInfo.windowWidth - 60; // 两侧 30rpx ≈ 30px
    const canvasH = 125; // 250rpx ≈ 125px

    // 先设置 canvas 尺寸确保渲染
    this.setData({
      canvasStyle: `width:${canvasW}px;height:${canvasH}px;`
    });

    // 等 canvas 渲染后再绘制
    setTimeout(() => {
      const ctx = wx.createCanvasContext('lineChart', this);

      const W = canvasW;
      const H = canvasH;

      const pad = { left: 25, right: 15, top: 20, bottom: 28 };
      const cw = W - pad.left - pad.right;
      const ch = H - pad.top - pad.bottom;

      let maxVal = 0;
      chartData.forEach(d => { if ((d.rawValue || 0) > maxVal) maxVal = d.rawValue; });
      maxVal = maxVal * 1.2 || 1;

      const pts = chartData.map((d, i) => ({
        x: pad.left + (i / Math.max(chartData.length - 1, 1)) * cw,
        y: pad.top + ch - ((d.rawValue || 0) / maxVal) * ch,
        val: d.value,
        date: d.date,
        show: d.showDate,
      }));

      // 填充区域
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pad.top + ch);
      pts.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(pts[pts.length - 1].x, pad.top + ch);
      ctx.closePath();
      ctx.setFillStyle('rgba(255,107,107,0.08)');
      ctx.fill();

      // 折线
      ctx.beginPath();
      ctx.setStrokeStyle('#FF6B6B');
      ctx.setLineWidth(2);
      pts.forEach((p, i) => { i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y); });
      ctx.stroke();

      // 数据点
      pts.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.setFillStyle('#FF6B6B');
        ctx.fill();
        ctx.setStrokeStyle('#ffffff');
        ctx.setLineWidth(1.5);
        ctx.stroke();
      });

      // 数值标注
      ctx.setFontSize(9);
      ctx.setFillStyle('#FF6B6B');
      ctx.setTextAlign('center');
      pts.forEach(p => {
        if (p.val && p.val !== '' && p.val !== '0') {
          ctx.fillText(p.val, p.x, p.y - 8);
        }
      });

      // 日期标注（仅标注指定日期）
      ctx.setFontSize(8);
      ctx.setFillStyle('#999999');
      ctx.setTextAlign('center');
      pts.forEach(p => {
        if (p.show) {
          ctx.fillText(p.date, p.x, H - 6);
        }
      });

      ctx.draw();
    }, 100);
  },

  calculateRanking: function (records) {
    const map = {};
    records.forEach((r) => {
      const name = (r.category && r.category.name) || "未分类";
      if (!map[name]) {
        map[name] = { amount: 0, emoji: (r.category && r.category.emoji) || '📝', categoryId: (r.category && r.category.id) || '' };
      }
      map[name].amount += r.amount;
    });

    const total = Object.values(map).reduce((a, b) => a + b.amount, 0);
    return Object.entries(map)
      .map(([category, data]) => ({
        category,
        emoji: data.emoji,
        categoryId: data.categoryId,
        amount: data.amount.toFixed(2),
        rawAmount: data.amount,
        percentage: total > 0 ? ((data.amount / total) * 100).toFixed(1) : '0.0',
      }))
      .sort((a, b) => b.rawAmount - a.rawAmount);
  },

  goToAddRecord: function () {
    wx.switchTab({
      url: "/pages/add/add",
    });
  },

  // 点击排行榜类别，打开明细弹窗
  showCategoryDetail: function (e) {
    const category = e.currentTarget.dataset.category;
    const emoji = e.currentTarget.dataset.emoji || '📝';
    const app = getApp();
    const records = app.globalData.userInfo ? (app.globalData.records || []) : [];
    const { currentType, currentPeriod } = this.data;
    const selectedDate = new Date(this.data.selectedDate);

    // 筛选该类别在当前时间范围内的记录
    const filtered = records.filter((r) => {
      if (r.type !== currentType) return false;
      const catName = (r.category && r.category.name) || '未分类';
      if (catName !== category) return false;
      if (!r.timestamp) return false;

      const d = new Date(r.timestamp);
      if (currentPeriod === 'week') {
        return this.isSameWeek(d, selectedDate);
      } else if (currentPeriod === 'month') {
        return d.getFullYear() === selectedDate.getFullYear() && d.getMonth() === selectedDate.getMonth();
      } else if (currentPeriod === 'year') {
        return d.getFullYear() === selectedDate.getFullYear();
      }
      return false;
    });

    const total = filtered.reduce((sum, r) => sum + r.amount, 0);
    const isPrivacy = this.data.isPrivacyMode;

    this.setData({
      showDetailPopup: true,
      detailCategory: category,
      detailEmoji: emoji,
      detailSortBy: 'amount',
      detailTotal: isPrivacy ? '***' : total.toFixed(2),
      detailRecords: this.sortDetailRecords(filtered, 'amount'),
    });
  },

  // 排序明细记录
  sortDetailRecords: function (records, sortBy) {
    const isPrivacy = this.data.isPrivacyMode;
    const sorted = [...records];
    if (sortBy === 'amount') {
      sorted.sort((a, b) => b.amount - a.amount);
    } else {
      sorted.sort((a, b) => b.timestamp - a.timestamp);
    }
    return sorted.map((r, i) => ({
      id: r.id || i,
      emoji: (r.category && r.category.emoji) || '📝',
      name: (r.category && r.category.name) || '未分类',
      amount: isPrivacy ? '***' : r.amount.toFixed(2),
      date: this.formatRecordDate(r.timestamp),
      remark: r.remark || '',
      rawAmount: r.amount,
    }));
  },

  // 格式化日期
  formatRecordDate: function (timestamp) {
    const d = new Date(timestamp);
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const h = d.getHours().toString().padStart(2, '0');
    const min = d.getMinutes().toString().padStart(2, '0');
    return `${m}月${day}日`;
  },

  // 切换排序方式
  switchDetailSort: function (e) {
    const sortBy = e.currentTarget.dataset.sort;
    if (sortBy === this.data.detailSortBy) return;
    const sorted = this.sortDetailRecords(
      this.data.detailRecords.map(r => ({
        ...r,
        amount: parseFloat(r.amount) || r.rawAmount,
        timestamp: 0, // 需要重新从原始数据排序
      })),
      sortBy
    );
    // 直接从原始数据重新筛选排序
    this.reSortDetail(sortBy);
  },

  // 重新排序明细
  reSortDetail: function (sortBy) {
    const app = getApp();
    const records = app.globalData.userInfo ? (app.globalData.records || []) : [];
    const { currentType, currentPeriod, detailCategory } = this.data;
    const selectedDate = new Date(this.data.selectedDate);

    const filtered = records.filter((r) => {
      if (r.type !== currentType) return false;
      const catName = (r.category && r.category.name) || '未分类';
      if (catName !== detailCategory) return false;
      if (!r.timestamp) return false;

      const d = new Date(r.timestamp);
      if (currentPeriod === 'week') {
        return this.isSameWeek(d, selectedDate);
      } else if (currentPeriod === 'month') {
        return d.getFullYear() === selectedDate.getFullYear() && d.getMonth() === selectedDate.getMonth();
      } else if (currentPeriod === 'year') {
        return d.getFullYear() === selectedDate.getFullYear();
      }
      return false;
    });

    this.setData({
      detailSortBy: sortBy,
      detailRecords: this.sortDetailRecords(filtered, sortBy),
    });
  },

  // 关闭明细弹窗
  hideDetailPopup: function () {
	this.setData({ showDetailPopup: false }, () => {
	  // 关闭弹窗后，如果是月视图，重新绘制折线图
	  if (this.data.currentPeriod === 'month') {
		setTimeout(() => {
		  this.drawLineChart();
		}, 100);
	  }
	});
  },
});
