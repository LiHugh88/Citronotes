// pages/about/about.js
Page({
  data: {
    version: 'v1.0.0',
    features: [
      { icon: '📋', title: '账单明细', desc: '按月查看，左滑删除，点击修改' },
      { icon: '📊', title: '图表分析', desc: '周/月/年多维度收支分析' },
      { icon: '✍️', title: '快速记账', desc: '丰富分类，支持补记，一键切换收支' },
      { icon: '🔔', title: '记账提醒', desc: '每日未记账自动提醒' },
      { icon: '🌙', title: '深色模式', desc: '全局深色主题，护眼省电' },
      { icon: '🔒', title: '隐私保护', desc: '一键隐藏所有金额' },
    ]
  },

  goBack: function () {
    wx.navigateBack();
  },
});
