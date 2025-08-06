const { app, BrowserWindow } = require("electron");
const path = require("path");
const { exec } = require("child_process");
const waitOn = require("wait-on");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
    },
  });

  // انتظر حتى يشتغل السيرفر على localhost:5000
  waitOn({ resources: ["http://localhost:5000"] }, () => {
    win.loadURL("http://localhost:5000");
  });
}

app.whenReady().then(() => {
  // شغّل السيرفر الخلفي (Node.js)
  exec("npm run dev", { cwd: __dirname }, (error, stdout, stderr) => {
    if (error) {
      console.error(`❌ فشل تشغيل السيرفر: ${error.message}`);
      return;
    }
    if (stderr) console.error(stderr);
    if (stdout) console.log(stdout);
  });

  createWindow();
});
