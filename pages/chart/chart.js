// pages/chart/chart.js
Page({
  data: {
    hasData: false,
    chartData: [],
    totalExpense: '0.00',
    averageExpense: '0.00',
    ranking: []
  },

  onShow: function() {
    this.calculateStats();
    const app = getApp();
    this.setData({ recordBtnStyle: app.globalData.recordBtnStyle || '' });
  },

  calculateStats: function() {
    const app = getApp();
    const records = app.globalData.records || [];
    
    if (records.length === 0) {
      this.setData({
        hasData: false,
        totalExpense: '0.00',
        averageExpense: '0.00',
        chartData: [],
        ranking: []
      });
      return;
    }
    
    // 只计算支出记录
    const expenseRecords = records.filter(record => record.type === 'expense');
    
    if (expenseRecords.length === 0) {
      this.setData({
        hasData: false,
        totalExpense: '0.00',
        averageExpense: '0.00'
      });
      return;
    }
    
    // 计算总支出
    const totalExpense = expenseRecords.reduce((sum, record) => sum + record.amount, 0);
    
    // 计算平均值（按记录数）
    const averageExpense = totalExpense / expenseRecords.length;
    
    // 生成图表数据（最近7天）
    const chartData = this.generateChartData(expenseRecords);
    
    // 计算排行榜（按分类）
    const ranking = this.calculateRanking(expenseRecords);
    
    this.setData({
      hasData: true,
      totalExpense: totalExpense.toFixed(2),
      averageExpense: averageExpense.toFixed(2),
      chartData: chartData,
      ranking: ranking
    });
  },

  generateChartData: function(expenseRecords) {
    // 生成最近7天的图表数据
    const days = 7;
    const chartData = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(now.getDate() - i);
      
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const dateStr = `${month}-${day}`;
      
      // 计算这天的总支出
      const dayExpenses = expenseRecords.filter(record => record.date === dateStr);
      const dayTotal = dayExpenses.reduce((sum, record) => sum + record.amount, 0);
      
      // 计算柱状图高度（最大高度设为80%）
      const maxAmount = Math.max(...expenseRecords.map(r => r.amount), 100);
      const height = dayTotal > 0 ? (dayTotal / maxAmount) * 80 : 10;
      
      chartData.push({
        date: `${month}-${day}`,
        value: dayTotal > 0 ? dayTotal.toFixed(2) : '0',
        height: height,
        color: dayTotal > 0 ? '#07C160' : '#E0E0E0'
      });
    }
    
    return chartData;
  },

  calculateRanking: function(expenseRecords) {
    // 按分类统计支出
    const categoryMap = {};
    
    expenseRecords.forEach(record => {
      const category = record.category?.name || '未分类';
      if (!categoryMap[category]) {
        categoryMap[category] = 0;
      }
      categoryMap[category] += record.amount;
    });
    
    // 计算总支出（用于计算百分比）
    const total = Object.values(categoryMap).reduce((sum, amount) => sum + amount, 0);
    
    // 转换为数组并排序
    const ranking = Object.entries(categoryMap)
      .map(([category, amount]) => ({
        category: category,
        amount: amount.toFixed(2),
        percentage: total > 0 ? ((amount / total) * 100).toFixed(1) : '0'
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
    
    return ranking;
  },

  // 跳转到记账页面
  goToAddRecord: function() {
    wx.navigateTo({
      url: '/pages/record/add'
    });
  }
});