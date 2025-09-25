
Page({
  data: {
    ctx: null as WechatMiniprogram.CanvasContext | null,
    points: [] as {x: number, y: number}[],
    isDrawing: false,
    history: [] as {points: {x: number, y: number}[]}[], // 历史记录
    currentIndex: 0, // 当前序列号
  },

  onLoad() {
    this.setData({
      ctx: wx.createCanvasContext('battleCanvas')
    })
  },

  handleTouchStart(e: WechatMiniprogram.TouchEvent) {
    const touch = e.touches[0]
    this.setData({
      isDrawing: true,
      points: [{x: touch.x, y: touch.y}]
    })
  },

  handleTouchMove(e: WechatMiniprogram.TouchEvent) {
    if (!this.data.isDrawing) return
    
    const touch = e.touches[0]
    const points = [...this.data.points, {x: touch.x, y: touch.y}]
    this.setData({ points })
    
    if (this.data.ctx && points.length >= 2) {
      const ctx = this.data.ctx
      ctx.setStrokeStyle('#000000')
      ctx.setLineWidth(2)
      ctx.setLineCap('round')
      
      ctx.moveTo(points[points.length - 2].x, points[points.length - 2].y)
      ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y)
      ctx.stroke()
      ctx.draw(true)
    }
  },

  handleTouchEnd() {
    if (this.data.points.length > 1) {
      // 保存当前笔画到历史当前位置
      const newHistory = [...this.data.history.slice(0, this.data.currentIndex), 
                         {points: [...this.data.points]}]
      this.setData({
        history: newHistory,
        currentIndex: newHistory.length,
      })
    }
    this.setData({
      isDrawing: false,
      points: []
    })
  },

  onUnload() {
    if (this.data.ctx) {
      this.data.ctx.draw()
    }
  },

  saveDrawing() {
    if (!this.data.ctx) return
    
    // 先绘制当前内容
    this.data.ctx.draw(true, () => {
      wx.canvasToTempFilePath({
        canvasId: 'battleCanvas',
        fileType: 'png',  // 使用PNG格式支持透明
        quality: 1,
        success: (res) => {
          const fs = wx.getFileSystemManager()
          const basePath = `${wx.env.USER_DATA_PATH}/assets/`
          
          // 检查并创建assets目录
          try {
            fs.accessSync(basePath)
          } catch (e) {
            fs.mkdirSync(basePath, true)
          }
          
          // 生成唯一文件名
          const timestamp = new Date().getTime()
          const filePath = `${basePath}battle_${timestamp}.png`
          
          // 保存文件
          fs.saveFile({
            tempFilePath: res.tempFilePath,
            filePath,
            success: () => {
              wx.showToast({
                title: '保存成功',
                icon: 'success'
              })
              console.log('图片保存路径:', filePath)
            },
            fail: (err) => {
              console.error('保存失败', err)
              wx.showToast({
                title: '保存失败',
                icon: 'none'
              })
            }
          })
        },
        fail: (err) => {
          console.error('导出图片失败', err)
          wx.showToast({
            title: '导出失败',
            icon: 'none'
          })
        }
      })
    })
  },

  // 回退操作
  undoDrawing() {
    if (this.data.currentIndex > 0) {
      this.setData({
        currentIndex: this.data.currentIndex - 1
      }, () => {
        this.redrawHistory()
      })
    } else {
      wx.showToast({
        title: '没有可回退的操作',
        icon: 'none'
      })
    }
  },

  redrawHistory() {
    if (!this.data.ctx) return
    
    // 清空画布
    this.data.ctx.clearRect(0, 0, 500, 500)
    this.data.ctx.draw(true)

    // 重绘历史到当前index
    for (let i = 0; i < this.data.currentIndex; i++) {
      const stroke = this.data.history[i]
      if (stroke.points.length < 2) continue
    
      this.data.ctx.beginPath()
      this.data.ctx.moveTo(stroke.points[0].x, stroke.points[0].y)
      for (let j = 1; j < stroke.points.length; j++) {
        this.data.ctx.lineTo(stroke.points[j].x, stroke.points[j].y)
      }
      this.data.ctx.stroke()
    }
    this.data.ctx.draw(true)
  },

  // 清除所有绘画
  clearDrawing() {
    if (!this.data.ctx) return
    
    // 清空画布
    this.data.ctx.clearRect(0, 0, 500, 500)
    this.data.ctx.draw(true)
    // 重置所有数据
    this.setData({
      points: [],
      history: [],
      currentIndex: 0,
      historyLength: 0
    });
  }
})