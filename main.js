 const { app, BrowserWindow, ipcMain } = require('electron'); 


function createWindow() {

  const win = new BrowserWindow({

    width: 1250,

    height: 850,

    transparent: true,

    frame: false, 

    webPreferences: {

      webviewTag: true,

      nodeIntegration: true,

      contextIsolation: false

    }

  });


  win.loadFile('index.html');

}



ipcMain.on('window-minimize', () => {

  BrowserWindow.getFocusedWindow()?.minimize();

});


ipcMain.on('window-maximize', () => {

  const win = BrowserWindow.getFocusedWindow();

  if (win) {

    if (win.isMaximized()) {

      win.unmaximize();

    } else {

      win.maximize();

    }

  }

});


ipcMain.on('window-close', () => {

  BrowserWindow.getFocusedWindow()?.close();

});


app.whenReady().then(createWindow);


app.on('window-all-closed', () => {

  if (process.platform !== 'darwin') app.quit();

});




