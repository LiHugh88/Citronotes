// pages/mine/mine.js
Page({
    data: {
    userInfo: null,
    hasUserInfo: false,
    canIUseGetUserProfile: false,
    sessionValid: false,
    authCode: "",
    isLoggingIn: false,
    loginTime: 0,
    sessionLabel: "有效",
    balanceClass: "positive",
    balancePrefix: "+",
    showLoginPopup: false,
    tempAvatarUrl: "",
    tempNickName: "",
    defaultAvatar: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",

    // 统计数据
    stats: {
        totalRecords: 0,
        totalExpense: '0.00',
        totalIncome: '0.00',
        currentMonthExpense: '0.00',
        balance: '0.00'
      },
      
      // 功能列表
      functions: [
        { id: 'budget', name: '月度预算', icon: '💰', color: '#FF6B6B' },
        { id: 'category', name: '分类管理', icon: '🏷️', color: '#4ECDC4' },
        { id: 'export', name: '数据导出', icon: '📤', color: '#45B7D1' },
        { id: 'backup', name: '数据备份', icon: '💾', color: '#96CEB4' },
        { id: 'feedback', name: '意见反馈', icon: '📝', color: '#FFEAA7' },
        { id: 'about', name: '关于我们', icon: 'ℹ️', color: '#DDA0DD' }
      ],
      
      // 设置选项
      settings: [
        { id: 'notification', name: '记账提醒', icon: '🔔', enabled: true },
        { id: 'darkMode', name: '深色模式', icon: '🌙', enabled: false },
        { id: 'privacy', name: '隐私设置', icon: '🔒', enabled: true }
      ],
      
      currentMonth: '12月'
    },
  
    onLoad: function (options) {
      // 检查是否可以使用 getUserProfile
      if (wx.getUserProfile) {
        this.setData({
          canIUseGetUserProfile: true
        });
      }
      
      // 加载用户信息
      this.loadUserInfo();
      
      // 加载统计数据
      this.loadStats();
      
      // 设置当前月份
    this.setCurrentMonth();

    // 初始检查会话状态
    this.checkSession();
  },

  onShow: function () {
    console.log("我的页面 onShow");

    // 更新tabBar状态
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 4, // 我的页面是第5个，索引为4
      });
    }

    // 刷新统计数据
    this.loadStats();

    // 设置事件监听
    this.setupEventListeners();

    // 返回页面时再检查一次会话状态
    this.checkSession();
  },
  
    onHide: function () {
      // 移除事件监听
      this.removeEventListeners();
    },
  
    onUnload: function () {
      // 移除事件监听
      this.removeEventListeners();
    },
  
    // 设置事件监听
    setupEventListeners: function() {
      const app = getApp();
      
      // 监听记账完成事件
      this.onRecordAdded = (record) => {
        console.log('我的页面收到记账事件，刷新统计数据');
        this.loadStats();
      };
      
      if (app.onEvent) {
        app.onEvent('recordAdded', this.onRecordAdded);
      }
    },
  
    // 移除事件监听
    removeEventListeners: function() {
      const app = getApp();
      if (app.offEvent && this.onRecordAdded) {
        app.offEvent('recordAdded', this.onRecordAdded);
      }
    },
  
  // 加载用户信息
  loadUserInfo: function () {
    const app = getApp();
    if (app.globalData.userInfo) {
      this.setData({
        userInfo: app.globalData.userInfo,
        hasUserInfo: true,
      });
      // 读取本地登录信息
      try {
        const authInfo = wx.getStorageSync("authInfo");
        if (authInfo && authInfo.loginTime) {
          this.setData({
            authCode: authInfo.authCode || "",
            loginTime: authInfo.loginTime || 0,
          });
        }
      } catch (e) {
        console.log("读取登录信息失败:", e);
      }
    } else {
      // 尝试从本地存储加载
      try {
        const userInfo = wx.getStorageSync("userInfo");
        if (userInfo) {
          this.setData({
            userInfo: userInfo,
            hasUserInfo: true,
          });
          app.globalData.userInfo = userInfo;
          // 同步读取登录信息
          const authInfo = wx.getStorageSync("authInfo");
          if (authInfo) {
            this.setData({
              authCode: authInfo.authCode || "",
              loginTime: authInfo.loginTime || 0,
            });
          }
        }
      } catch (e) {
        console.log("读取用户信息失败:", e);
      }
    }
  },

  // 检查会话是否有效
  checkSession: function () {
    wx.checkSession({
      success: () => {
        this.setData({
          sessionValid: true,
          sessionLabel: "有效",
        });
      },
      fail: () => {
        this.setData({
          sessionValid: false,
          sessionLabel: "需刷新",
        });
        // 如果已登录用户信息存在，则静默刷新登录code
        if (this.data.hasUserInfo) {
          this.refreshLoginCode();
        }
      },
    });
  },

  // 刷新登录code
  refreshLoginCode: function () {
    wx.login({
      timeout: 5000,
      success: (res) => {
        if (res.code) {
          this.setData({
            authCode: res.code,
            loginTime: Date.now(),
            sessionValid: true,
            sessionLabel: "有效",
          });
          try {
            wx.setStorageSync("authInfo", {
              authCode: res.code,
              loginTime: Date.now(),
            });
          } catch (e) {
            console.log("保存登录信息失败:", e);
          }
        } else {
          console.log("获取登录code失败:", res);
        }
      },
      fail: (err) => {
        console.log("wx.login 调用失败:", err);
      },
    });
  },
  
    // 加载统计数据
    loadStats: function() {
      const app = getApp();
      const records = app.globalData.records || [];
      
      let totalExpense = 0;
      let totalIncome = 0;
      let currentMonthExpense = 0;
      
      const currentMonth = new Date().getMonth() + 1; // 1-12
      
      records.forEach(record => {
        if (record.type === 'expense') {
          totalExpense += record.amount;
          
          // 计算当月支出
          if (record.date) {
            const [month] = record.date.split('-');
            if (parseInt(month) === currentMonth) {
              currentMonthExpense += record.amount;
            }
          }
        } else if (record.type === 'income') {
          totalIncome += record.amount;
        }
      });
      
    const balance = totalIncome - totalExpense;

    this.setData({
      stats: {
        totalRecords: records.length,
        totalExpense: totalExpense.toFixed(2),
        totalIncome: totalIncome.toFixed(2),
        currentMonthExpense: currentMonthExpense.toFixed(2),
        balance: balance.toFixed(2),
      },
      balanceClass: balance >= 0 ? "positive" : "negative",
      balancePrefix: balance >= 0 ? "+" : "",
    });
  },

  // 设置当前月份
  setCurrentMonth: function () {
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
    this.setData({
      currentMonth: months[now.getMonth()],
    });
  },

  // 显示登录弹窗
  showLoginModal: function () {
    this.setData({ showLoginPopup: true });
  },

  // 隐藏登录弹窗
  hideLoginModal: function () {
    this.setData({ showLoginPopup: false });
  },

  // 处理微信头像选择
  onChooseAvatar: function (e) {
    const { avatarUrl } = e.detail;
    this.setData({ tempAvatarUrl: avatarUrl });
  },

  // 昵称输入
  onNicknameInput: function (e) {
    // 移除这个方法，减少干扰
  },

  // 昵称失去焦点（针对微信昵称快捷填充）
  onNicknameBlur: function (e) {
    const value = e.detail.value;
    console.log("昵称失去焦点:", value);
    // 不再使用 setData 同步，避免反向干扰输入框显示
  },

  // 保存用户信息并登录
  saveUserInfo: function (e) {
    console.log("表单提交内容:", e.detail.value);
    // 强制从表单 detail 中提取值
    const finalNickname = e.detail.value.nickname;
    const { tempAvatarUrl } = this.data;

    if (!tempAvatarUrl) {
      wx.showToast({ title: "请设置头像", icon: "none" });
      return;
    }

    if (!finalNickname) {
      wx.showToast({ title: "请输入或选择昵称", icon: "none" });
      return;
    }

    const userInfo = {
      avatarUrl: tempAvatarUrl,
      nickName: finalNickname,
    };

    // 保存到全局和本地
    const app = getApp();
    app.globalData.userInfo = userInfo;
    wx.setStorageSync("userInfo", userInfo);

    // 登录后重新加载本地记账数据到全局
    if (app.loadLocalData) {
      app.loadLocalData();
    }

    this.setData({
      userInfo: userInfo,
      hasUserInfo: true,
      showLoginPopup: false,
    });

    // 刷新当前页面的统计数据
    this.loadStats();

    // 触发微信登录 code 获取
    this.refreshLoginCode();

    // 触发数据更新事件，通知其他页面显示数据
    if (app.emitEvent) {
      app.emitEvent("recordAdded", null);
    }

    wx.showToast({ title: "登录成功", icon: "success" });
  },

  // 退出登录
  logout: function () {
    wx.showModal({
      title: "确认退出",
      content: "确定要退出登录吗？退出后将隐藏记账记录，重新登录后可查看。",
      success: (res) => {
        if (res.confirm) {
          // 清除用户信息，但不物理删除本地记账记录
          const app = getApp();
          app.globalData.userInfo = null;
          app.globalData.records = []; // 内存中清空，防止退出后其他页面还能看到

          this.setData({
            userInfo: null,
            hasUserInfo: false,
            sessionValid: false,
            sessionLabel: "需刷新",
            authCode: "",
            loginTime: 0,
          });

          try {
            wx.removeStorageSync("userInfo");
            wx.removeStorageSync("authInfo");
            // 注意：这里不再执行 wx.removeStorageSync("records")，保留用户数据
          } catch (e) {
            console.log("清除信息失败:", e);
          }

          // 刷新当前页面的统计数据（会显示为0）
          this.loadStats();

          // 触发数据更新事件，通知其他页面隐藏数据
          if (app.emitEvent) {
            app.emitEvent("recordAdded", null);
          }

          wx.showToast({
            title: "已退出登录",
            icon: "success",
          });
        }
      },
    });
  },
  
    // 查看所有账单
    viewAllRecords: function() {
      wx.switchTab({
        url: '/pages/index/index'
      });
    },
  
    // 查看图表
    viewCharts: function() {
      wx.switchTab({
        url: '/pages/chart/chart'
      });
    },
  
    // 功能点击事件
    onFunctionTap: function(e) {
      const id = e.currentTarget.dataset.id;
      console.log('点击功能:', id);
      
      switch(id) {
        case 'budget':
          this.editBudget();
          break;
        case 'category':
          wx.navigateTo({
            url: '/pages/category/category'
          });
          break;
        case 'export':
          this.exportData();
          break;
        case 'backup':
          this.backupData();
          break;
        case 'feedback':
          this.giveFeedback();
          break;
        case 'about':
          wx.navigateTo({
            url: '/pages/about/about'
          });
          break;
      }
    },
  
    // 编辑预算
    editBudget: function() {
      const app = getApp();
      const currentBudget = app.globalData.budget || 600;
      
      wx.showModal({
        title: '修改月度预算',
        content: '请输入新的预算金额',
        editable: true,
        placeholderText: currentBudget.toString(),
        success: (res) => {
          if (res.confirm && res.content) {
            const newBudget = parseFloat(res.content);
            if (!isNaN(newBudget) && newBudget > 0) {
              // 更新全局数据
              app.globalData.budget = newBudget;
              
              // 保存到本地存储
              try {
                wx.setStorageSync('budget', newBudget);
              } catch (e) {
                console.log('保存预算失败', e);
              }
              
              // 触发预算更新事件
              if (app.emitEvent) {
                app.emitEvent('budgetUpdated', newBudget);
              }
              
              wx.showToast({
                title: '预算已更新',
                icon: 'success'
              });
            } else {
              wx.showToast({
                title: '请输入有效的金额',
                icon: 'none'
              });
            }
          }
        }
      });
    },
  
    // 导出数据
    exportData: function() {
      const app = getApp();
      const records = app.globalData.records || [];
      
      if (records.length === 0) {
        wx.showToast({
          title: '暂无数据可导出',
          icon: 'none'
        });
        return;
      }
      
      // 将数据转换为CSV格式
      let csvContent = '日期,类型,分类,金额,备注\n';
      
      records.forEach(record => {
        const date = record.date || '';
        const type = record.type === 'expense' ? '支出' : '收入';
        const category = record.category?.name || '未分类';
        const amount = record.amount || 0;
        const remark = record.remark || '';
        
        csvContent += `${date},${type},${category},${amount},${remark}\n`;
      });
      
      // 在实际应用中，这里应该将数据保存为文件
      // 由于小程序限制，这里只是简单提示
      wx.showModal({
        title: '数据导出',
        content: `共导出 ${records.length} 条记录\n\n数据已复制到剪贴板`,
        showCancel: false,
        success: () => {
          // 复制到剪贴板
          wx.setClipboardData({
            data: csvContent,
            success: () => {
              wx.showToast({
                title: '数据已复制',
                icon: 'success'
              });
            }
          });
        }
      });
    },
  
    // 数据备份
    backupData: function() {
      const app = getApp();
      const records = app.globalData.records || [];
      
      if (records.length === 0) {
        wx.showToast({
          title: '暂无数据可备份',
          icon: 'none'
        });
        return;
      }
      
      // 在实际应用中，这里应该将数据备份到云端
      wx.showModal({
        title: '数据备份',
        content: `确定要备份 ${records.length} 条记账记录吗？`,
        success: (res) => {
          if (res.confirm) {
            // 模拟备份过程
            wx.showLoading({
              title: '备份中...',
            });
            
            setTimeout(() => {
              wx.hideLoading();
              wx.showToast({
                title: '备份成功',
                icon: 'success'
              });
            }, 1500);
          }
        }
      });
    },
  
    // 意见反馈
    giveFeedback: function() {
      wx.showModal({
        title: '意见反馈',
        content: '请将您的意见和建议发送到邮箱：feedback@example.com',
        confirmText: '复制邮箱',
        success: (res) => {
          if (res.confirm) {
            wx.setClipboardData({
              data: 'feedback@example.com',
              success: () => {
                wx.showToast({
                  title: '邮箱已复制',
                  icon: 'success'
                });
              }
            });
          }
        }
      });
    },
  
    // 切换设置选项
    toggleSetting: function(e) {
      const id = e.currentTarget.dataset.id;
      const index = e.currentTarget.dataset.index;
      
      const settings = [...this.data.settings];
      settings[index].enabled = !settings[index].enabled;
      
      this.setData({ settings });
      
      // 保存设置
      try {
        wx.setStorageSync('settings', settings);
      } catch (e) {
        console.log('保存设置失败:', e);
      }
      
      const action = settings[index].enabled ? '开启' : '关闭';
      wx.showToast({
        title: `${action}成功`,
        icon: 'success'
      });
    },
  
    // 清除所有数据
    clearAllData: function() {
      wx.showModal({
        title: '警告',
        content: '此操作将清除所有记账记录，且无法恢复！',
        confirmColor: '#FF0000',
        success: (res) => {
          if (res.confirm) {
            const app = getApp();
            app.globalData.records = [];
            
            try {
              wx.removeStorageSync('records');
            } catch (e) {
              console.log('清除数据失败:', e);
            }
            
            // 刷新统计数据
            this.loadStats();
            
            // 触发数据更新事件
            if (app.emitEvent) {
              app.emitEvent('recordAdded', null);
            }
            
            wx.showToast({
              title: '数据已清除',
              icon: 'success'
            });
          }
        }
      });
    },
  
    // 分享功能
    onShareAppMessage: function() {
      return {
        title: '我的记账本',
        path: '/pages/index/index',
        imageUrl: '/images/share.jpg'
      };
    }
  });