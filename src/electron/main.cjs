const { app, BrowserWindow } = require('electron/main')
const path = require('path')

const createWindow = () => {
  const win = new BrowserWindow({
    webPreferences: {
      webSecurity: false,
    },
    width: 1400,
    height: 1000,
    autoHideMenuBar: true,
    minHeight: 400,
    minWidth: 700,
  })

  const indexPath = path.join(__dirname, '../../dist/index.html')
  win.loadFile(indexPath)
  // win.webContents.openDevTools()
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})