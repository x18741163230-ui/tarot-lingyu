// custom-tab-bar/index.js
Component({
  data: {
    selected: 0,
    color: "#E2D1B0",
    selectedColor: "#E2D1B0",
    backgroundColor: "#0D0D15",
    list: [
      {
        pagePath: "/pages/index/index",
        iconPath: "/assets/tabbar/guide.png",
        selectedIconPath: "/assets/tabbar/guide-active.png",
        text: "每日指引"
      },
      {
        pagePath: "/pages/selection/selection",
        iconPath: "/assets/tabbar/deep.png",
        selectedIconPath: "/assets/tabbar/deep-active.png",
        text: "深度占卜"
      },
      {
        pagePath: "/pages/mine/mine",
        iconPath: "/assets/tabbar/mine.png",
        selectedIconPath: "/assets/tabbar/mine-active.png",
        text: "我的"
      }
    ]
  },
  attached() {
    this.setSelected()
  },
  methods: {
    setSelected() {
      const pages = getCurrentPages()
      if (!pages || pages.length === 0) {
        return
      }
      const currentPage = pages[pages.length - 1]
      if (!currentPage || !currentPage.route) {
        return
      }
      const url = currentPage.route
      const selected = this.data.list.findIndex(item => {
        return item.pagePath === `/${url}`
      })
      this.setData({
        selected: selected === -1 ? 0 : selected
      })
    },
    switchTab(e) {
      const data = e.currentTarget.dataset
      const url = data.path
      wx.switchTab({ url })
      this.setData({
        selected: data.index
      })
    }
  }
})




