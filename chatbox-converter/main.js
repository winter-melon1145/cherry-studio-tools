const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const { exportBranches } = require('./src/Converters/chatboxConverter');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  // 在 createWindow 中
  mainWindow.loadFile(path.join(__dirname, 'build/index.html'));

  const template = [
    { label: '文件', submenu: [{ label: '退出', role: 'quit' }] },
    { label: '编辑', submenu: [
      { label: '撤销', role: 'undo' },
      { label: '重做', role: 'redo' },
      { label: '剪切', role: 'cut' },
      { label: '复制', role: 'copy' },
      { label: '粘贴', role: 'paste' },
      { label: '全选', role: 'selectAll' }
    ]},
    { label: '视图', submenu: [
      { label: '重新加载', role: 'reload' },
      { label: '开发者工具', role: 'toggleDevTools' }
    ]}
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  createWindow();

  ipcMain.handle('open-files', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'JSON 或 Markdown', extensions: ['json', 'md'] }],
    });
    return result.filePaths;
  });

  ipcMain.handle('open-directory', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory'],
    });
    return result.filePaths[0];
  });

  ipcMain.handle('convert-and-save', async (event, { files, outputDir, merge }) => {
    const allResults = [];
    for (const filePath of files) {
      try {
        const baseName = path.basename(filePath, '.json');
        const subDir = path.join(outputDir, baseName);
        await fs.mkdir(subDir, { recursive: true });
        const results = await exportBranches(filePath, subDir);
        allResults.push(...results);
      } catch (err) {
        console.error(`处理文件 ${filePath} 失败:`, err);
      }
    }
    return allResults;
  });

  ipcMain.handle('save-manual', async (event, { content, outputDir, fileName }) => {
    const filePath = path.join(outputDir, fileName || 'manual.md');
    await fs.writeFile(filePath, content, 'utf-8');
    return filePath;
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});