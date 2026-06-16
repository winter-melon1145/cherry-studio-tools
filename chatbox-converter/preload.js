const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  openFiles: () => ipcRenderer.invoke('open-files'),
  openDirectory: () => ipcRenderer.invoke('open-directory'),
  convertAndSave: (options) => ipcRenderer.invoke('convert-and-save', options),
  saveManual: (options) => ipcRenderer.invoke('save-manual', options),
});