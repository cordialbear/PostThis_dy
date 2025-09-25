
Page({
  data: {
    cameraContext: null as WechatMiniprogram.CameraContext | null,
    x: 50,
    y: 50,
    width: 300,
    height: 300,
    isLongPressed: false,
    isResizeMode: false,
    redSquareClass: 'red-square',
    lastDistance: 0 as number | undefined,
    lastTouch: { clientX: 0, clientY: 0 } as { clientX: number; clientY: number },
    cover: 'test.png',
    isReversed: false,
    showChallengeList: false,
    challenges: [
      { thumbnail: 'test.png', count: 5 },
      { thumbnail: 'app.jpg', count: 3 },
    ],
    showPosePanel: false,
    poseTypes: [
      {
        id: 'pose1',
        name: '基础姿势',
        poses: [
          { id: 'p1', image: '/assets/pose1.png' },
          { id: 'p2', image: '/assets/pose2.png' }
        ]
      },
      {
        id: 'pose2',
        name: '创意姿势',
        poses: [
          { id: 'p3', image: '/assets/pose3.png' },
          { id: 'p4', image: '/assets/pose4.png' }
        ]
      },
      {
        id: 'pose3',
        name: '情侣姿势',
        poses: [
          { id: 'p5', image: '/assets/pose5.png' },
          { id: 'p6', image: '/assets/pose6.png' }
        ]
      }
    ],
    selectedPoseType: 0
  },

  onLoad() {
    this.setData({
      cameraContext: wx.createCameraContext()
    });
  },

  takePhoto() {
    if (!this.data.cameraContext) return;
    
    this.data.cameraContext.takePhoto({
      quality: 'high',
      success: (res: WechatMiniprogram.TakePhotoSuccessCallbackResult) => {
        wx.previewImage({
          urls: [res.tempImagePath]
        });
      }
    });
  },

  onBack() {
    console.log("on back is called.")
    wx.navigateBack();
  },

  onLongPress() {
    console.log("onLongPress")
    this.setData({ 
      isLongPressed: true,
      redSquareClass: 'red-square active'
    });
  },

  onCameraTap() {
    this.setData({
      redSquareClass: 'red-square',
      isResizeMode: false
    });
  },

  onTouchMove(e: WechatMiniprogram.TouchEvent) {
    console.log("onTouchMove")
    if (this.data.isResizeMode) {
      const touch = e.touches[0];
      const { x, y, width, height } = this.data;
      const edgeThreshold = 100; // 边框内外40px范围

      // 计算点击位置与边框的距离
      const distLeft = Math.abs(touch.clientX - x);
      const distRight = Math.abs(touch.clientX - (x + width));
      const distTop = Math.abs(touch.clientY - y);
      const distBottom = Math.abs(touch.clientY - (y + height));
      console.log(`isResizeMode x: ${touch.clientX} ${x} ${distLeft}   ${distRight}  Y: ${touch.clientY}  ${y}   ${distTop}   ${distBottom}`)
      if (distLeft < edgeThreshold) {
        // 调整左边
        console.log(" isResizeMode  distLeft")
        const newWidth = width + (x - touch.clientX);
        const ratio = height / width;
        this.setData({
          x: touch.clientX,
          width: newWidth,
          height: newWidth * ratio
        });
      } else if (distRight < edgeThreshold) {
        // 调整右边
        console.log(" isResizeMode  distRight")
        const newWidth = touch.clientX - x;
        const ratio = height / width;
        this.setData({
          width: newWidth,
          height: newWidth * ratio
        });
      } else if (distTop < edgeThreshold) {
        // 调整上边
        console.log(" isResizeMode  top")
        const newHeight = height + (y - touch.clientY);
        const ratio = width / height;
        this.setData({
          y: touch.clientY,
          height: newHeight,
          width: newHeight * ratio
        });
      } else if (distBottom < edgeThreshold) {
        // 调整下边
        console.log(" isResizeMode  bottom")
        const newHeight = touch.clientY - y;
        const ratio = width / height;
        this.setData({
          height: newHeight,
          width: newHeight * ratio
        });
      }
    } else if (this.data.isLongPressed) {
      const touches = e.touches;
      if (touches.length >= 2) {
          // 双指模式：基于两点间距离差移动
          const touch1 = touches[0];
          const touch2 = touches[1];
          const currentDistance = Math.sqrt(
              Math.pow(touch2.clientX - touch1.clientX, 2) + 
              Math.pow(touch2.clientY - touch1.clientY, 2)
          );
          
          if (this.lastDistance) {
              const delta = currentDistance - this.lastDistance;
              const centerX = (touch1.clientX + touch2.clientX) / 2;
              const centerY = (touch1.clientY + touch2.clientY) / 2;
              
              this.setData({
                  x: centerX - 50,
                  y: centerY - 50
              });
          }
          this.lastDistance = currentDistance;
      } else {
          // 单指模式：基于当前点与上次的相对位移
          const touch = e.touches[0];
          if (this.lastTouch) {
              if (this.lastTouch.clientX >= 0 && this.lastTouch.clientY >= 0) {
                  const deltaX = touch.clientX - this.lastTouch.clientX;
                  const deltaY = touch.clientY - this.lastTouch.clientY;
                  this.setData({
                      x: this.data.x + deltaX,
                      y: this.data.y + deltaY
                  });
              }
          }
          this.lastTouch = { clientX: touch.clientX, clientY: touch.clientY };
        }
    }
  },

  lastTapTime: 0,

  onDoubleClick() {
    const currentTime = Date.now();
    console.log("onLongPress")
    if (currentTime - this.lastTapTime < 300) {
      // 双击事件
      this.setData({
        isResizeMode: true,
        redSquareClass: 'red-square resize-mode'
      });
    }
    this.lastTapTime = currentTime;
  },

  onTouchEnd() {
    console.log("onTouchEnd")
    this.setData({ 
      isLongPressed: false,
      redSquareClass: 'red-square'
    });
    this.lastTouch = { clientX: -1, clientY: -1 };
  },

  reverse() {
    this.setData({
      isReversed: !this.data.isReversed
    });
  },

  toggleChallengeList() {
    this.setData({
      showChallengeList: !this.data.showChallengeList
    });
  },

  togglePosePanel() {
    this.setData({ showPosePanel: !this.data.showPosePanel })
  },

  selectPoseType(e: WechatMiniprogram.BaseEvent) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      selectedPoseType: index
    });
  }
});