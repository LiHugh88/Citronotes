Component({
    data: {
      selected: 0,
      list: [
        {
          pagePath: "/pages/index/index",
          text: "明细",
          iconPath: "/images/tab/detail.png",
          selectedIconPath: "/images/tab/detail_active.png",
          center: false
        },
        {
          pagePath: "/pages/chart/chart",
          text: "图表",
          iconPath: "/images/tab/chart.png",
          selectedIconPath: "/images/tab/chart_active.png",
          center: false
        },
        {
          pagePath: "/pages/add/add",
          text: "记账",
          iconPath: "/images/tab/record.png",
          selectedIconPath: "/images/tab/record_active.png",
          center: true
        },
        {
          pagePath: "/pages/discover/discover",
          text: "功能板块",
          iconPath: "/images/tab/discover.png",
          selectedIconPath: "/images/tab/discover_active.png",
          center: false
        },
        {
          pagePath: "/pages/mine/mine",
          text: "我的",
          iconPath: "/images/tab/mine.png",
          selectedIconPath: "/images/tab/mine_active.png",
          center: false
        }
      ]
    },
  
    lifetimes: {
      // 在组件挂载时设置选中状态
      attached() {
        this.updateSelected()
      }
    },
  
    pageLifetimes: {
      // 每次页面显示时更新选中状态
      show() {
        this.updateSelected()
      }
    },
  
    methods: {
      switchTab(e) {
        const data = e.currentTarget.dataset
        const url = data.path
        
        // 先更新选中状态，再切换tab
        this.setData({
          selected: data.index
        })
        
        // 延迟切换，确保UI更新
        setTimeout(() => {
          wx.switchTab({ url })
        }, 50)
      },
      
      // 更新选中状态的方法
      updateSelected() {
        const pages = getCurrentPages()
        if (pages.length === 0) return
        
        const currentPage = pages[pages.length - 1]
        const currentPath = '/' + currentPage.route
        
        // 查找当前路径对应的索引
        const index = this.data.list.findIndex(item => 
          item.pagePath === currentPath
        )
        
        if (index !== -1 && index !== this.data.selected) {
          this.setData({
            selected: index
          })
        }
      }
    }
  })