import React, { useState, useRef, useEffect } from 'react';

const Group = ({ group, index, updateGroup, deleteGroup, addBelow }) => {
  const [collapsed, setCollapsed] = useState(false);
  const previewText = group.user?.substring(0, 50) || '用户问题';

  return (
    <div style={{ border: '1px solid #ddd', marginBottom: 16, padding: 12, borderRadius: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setCollapsed(!collapsed)}>
        <span><strong>对话组 #{index + 1}</strong> - {collapsed ? previewText : '展开中'}</span>
        <span>{collapsed ? '▶' : '▼'}</span>
      </div>
      {!collapsed && (
        <div style={{ marginTop: 12 }}>
          <div><label>用户提问：</label><textarea rows={2} value={group.user || ''} onChange={e => updateGroup(index, { user: e.target.value })} style={{ width: '100%' }} /></div>
          <div><label>AI 思考过程（可选）：</label><textarea rows={2} value={group.thinking || ''} onChange={e => updateGroup(index, { thinking: e.target.value })} style={{ width: '100%' }} /></div>
          <div><label>AI 回答：</label><textarea rows={3} value={group.answer || ''} onChange={e => updateGroup(index, { answer: e.target.value })} style={{ width: '100%' }} /></div>
          <div style={{ marginTop: 8 }}>
            <button onClick={() => addBelow(index)} style={{ marginRight: 8 }}>+ 在下方添加</button>
            <button onClick={() => deleteGroup(index)} style={{ background: '#ff4d4f', color: 'white' }}>删除本组</button>
          </div>
        </div>
      )}
    </div>
  );
};

const ManualInput = () => {
  const [groups, setGroups] = useState([{ user: '', thinking: '', answer: '' }]);
  const [outputDir, setOutputDir] = useState('');
  const [saving, setSaving] = useState(false);
  const containerRef = useRef(null);

  const updateGroup = (idx, updates) => {
    const newGroups = [...groups];
    newGroups[idx] = { ...newGroups[idx], ...updates };
    setGroups(newGroups);
  };

  const deleteGroup = (idx) => {
    if (groups.length === 1) return alert('至少保留一组对话');
    const newGroups = groups.filter((_, i) => i !== idx);
    setGroups(newGroups);
  };

  const addBelow = (idx) => {
    const newGroups = [...groups];
    newGroups.splice(idx + 1, 0, { user: '', thinking: '', answer: '' });
    setGroups(newGroups);
  };

  const selectOutputDir = async () => {
    const dir = await window.electronAPI.openDirectory();
    if (dir) setOutputDir(dir);
  };

  const save = async () => {
    if (!outputDir) return alert('请选择输出目录');
    const content = groups.map(g => {
      let md = `## User\n${g.user}\n\n## Assistant\n`;
      if (g.thinking?.trim()) md += `:::thinking\n${g.thinking}\n:::\n\n`;
      md += `${g.answer}\n\n---\n`;
      return md;
    }).join('\n');
    const fileName = `manual_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.md`;
    setSaving(true);
    try {
      const savedPath = await window.electronAPI.saveManual({ content, outputDir, fileName });
      alert(`保存成功：${savedPath}`);
    } catch (err) {
      alert('保存失败：' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={containerRef} style={{ height: '100%', overflowY: 'auto' }}>
      <h2>手动录入对话</h2>
      <p>每组包含用户问题、AI思考过程(可选)、AI回答。思考过程为空时不会生成 :::thinking 块。</p>
      <div style={{ marginBottom: 16 }}>
        <button onClick={() => setGroups([...groups, { user: '', thinking: '', answer: '' }])}>+ 在末尾添加一组</button>
        <button onClick={selectOutputDir} style={{ marginLeft: 16 }}>选择输出目录</button>
        {outputDir && <span style={{ marginLeft: 16 }}>📁 {outputDir}</span>}
      </div>
      {groups.map((group, idx) => (
        <Group key={idx} group={group} index={idx} updateGroup={updateGroup} deleteGroup={deleteGroup} addBelow={addBelow} />
      ))}
      <div style={{ marginTop: 20 }}>
        <button onClick={save} disabled={saving}>保存为 Markdown 文件</button>
      </div>
    </div>
  );
};

export default ManualInput;