import React, { useState } from 'react';
import ManualInput from './components/ManualInput';
import HelpModal from './components/HelpModal';

function App() {
  const [activeTab, setActiveTab] = useState('batch');
  const [files, setFiles] = useState([]);
  const [outputDir, setOutputDir] = useState('');
  const [merge, setMerge] = useState(false);
  const [converting, setConverting] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);

  const selectFiles = async () => {
    if (window.electronAPI) {
      const paths = await window.electronAPI.openFiles();
      if (paths) setFiles(paths);
    } else {
      alert('electronAPI not available');
    }
  };

  const selectOutputDir = async () => {
    if (window.electronAPI) {
      const dir = await window.electronAPI.openDirectory();
      if (dir) setOutputDir(dir);
    } else {
      alert('electronAPI not available');
    }
  };

  const convert = async () => {
    if (!files.length || !outputDir) return alert('请选择文件和输出目录');
    setConverting(true);
    try {
      if (window.electronAPI) {
        const results = await window.electronAPI.convertAndSave({ files, outputDir, merge });
        alert(`转换完成！\n成功保存 ${results.length} 个文件`);
      } else {
        alert('electronAPI not available');
      }
    } catch (err) {
      alert('转换失败：' + err.message);
    } finally {
      setConverting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* 顶部导航栏 */}
      <div style={{ padding: '10px', borderBottom: '1px solid #ccc', display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <button onClick={() => setActiveTab('batch')} style={{ marginRight: 10, fontWeight: activeTab === 'batch' ? 'bold' : 'normal' }}>
            批量转换
          </button>
          <button onClick={() => setActiveTab('manual')} style={{ fontWeight: activeTab === 'manual' ? 'bold' : 'normal' }}>
            手动录入
          </button>
        </div>
        <button onClick={() => setHelpVisible(true)}>❓ 帮助</button>
      </div>

      {/* 内容区域 */}
      <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
        {activeTab === 'batch' && (
          <div>
            <h2>批量转换 Chatbox 导出的 JSON 文件</h2>
            <button onClick={selectFiles}>选择 JSON 文件</button>
            {files.length > 0 && <p>已选 {files.length} 个文件</p>}
            <button onClick={selectOutputDir}>选择输出目录</button>
            {outputDir && <p>输出目录: {outputDir}</p>}
            <label>
              <input type="checkbox" checked={merge} onChange={(e) => setMerge(e.target.checked)} />
              合并为一个文件
            </label>
            <br /><br />
            <button onClick={convert} disabled={converting}>
              {converting ? '转换中...' : '开始转换'}
            </button>
          </div>
        )}

        {activeTab === 'manual' && <ManualInput />}
      </div>

      <HelpModal visible={helpVisible} onClose={() => setHelpVisible(false)} />
    </div>
  );
}

export default App;