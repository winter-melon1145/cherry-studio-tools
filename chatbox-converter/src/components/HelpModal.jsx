// src/components/HelpModal.jsx
import React from 'react';

const HelpModal = ({ visible, onClose }) => {
  if (!visible) return null;

  const helpHTML = `
    <div style="font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.5;">
      <h2>📖 帮助说明</h2>
      
      <div style="background: #fff3cd; border-left: 5px solid #ffc107; padding: 12px; margin: 16px 0;">
        <p style="margin: 0; font-weight: bold;">⚠️ 使用前必读：备份极其重要！请仔细阅读以下每个步骤！</p>
      </div>

      <h3>1️⃣ 将 Chatbox 的单个对话导出为可导入的 Markdown</h3>
      <div style="margin-left: 16px;">
        <p><span style="color: red; font-weight: bold;">【第一步：导出全部聊天记录备份（极其重要！）】</span>
        <span style="color: green; font-weight: bold;">【第一步：导出全部聊天记录备份（极其重要！）】</span>
        <span style="color: blue; font-weight: bold;">【第一步：导出全部聊天记录备份（极其重要！）】</span>
        <span style="color: black; font-weight: bold;">【第一步：导出全部聊天记录备份（极其重要！）】</span><br/>
        请务必先执行：Chatbox → 设置 → 数据 → 导出全部备份。保存好这个文件！否则一旦误删，聊天记录将永久丢失！</p>
        
        <p><span style="color: red; font-weight: bold;">【第二步：取消所有收藏】</span> 点击左侧边栏顶部的星标筛选，把所有带星号的收藏取消（每个对话右上角的星星点掉）。</p>
        <p><span style="color: green; font-weight: bold;">【第三步：只收藏你要导出的那个对话】</span> 找到你需要导出的单个对话，点击其右上角星星，它会自动置顶。</p>
        <p><span style="color: blue; font-weight: bold;">【第四步：删除其他不需要的对话】</span> 点击左侧边栏右上角的垃圾桶图标 → 选择“删除底下的对话” → 填入一个很小的数字（比如 1），只保留最上面的那一个对话 → 手动再检查一遍，把其他任何多余的对话都删干净。</p>
        <p><span style="color: black; font-weight: bold;">【第五步：导出单个对话】</span> 点击设置 → 常规 → 往下滑 → 导出聊天记录备份 → <strong>只勾选“聊天记录”，不勾选“API Key”、“设置”等</strong> → 导出。</p>
        <p><span style="color: #e67e22; font-weight: bold;">【第六步】</span> 打开本工具（Chatbox → Markdown 转换器）→ 选择“批量转换” → 选择刚才导出的 JSON 文件 → 选择输出目录 → 点击“开始转换”，即可得到多个 Markdown 文件（每个分支一个文件）。</p>
        <p><span style="color: #9b59b6; font-weight: bold;">【第七步】</span> 打开魔改版 Cherry Studio → 导入对话框 → 点击“选择文件” → 批量选择所有生成的 .md 文件 → 勾选“将所有对话合并到同一个助手” → 导入完成。</p>
      </div>

      <h3>2️⃣ 如果 Chatbox 出现 Bug（例如导出仍然包含多个对话）</h3>
      <div style="margin-left: 16px;">
        <p><span style="color: red; font-weight: bold;">【再次强调：先备份！先备份！先备份！】</span>
        <span style="color: green; font-weight: bold;">【再次强调：先备份！先备份！先备份！】</span>
        <span style="color: blue; font-weight: bold;">【再次强调：先备份！先备份！先备份！】</span>
        <span style="color: black; font-weight: bold;">【再次强调：先备份！先备份！先备份！】</span></p>
        <p>如果遇到老聊天记录删不干净的情况，建议：</p>
        <ul>
          <li>用 Revo Uninstaller 等工具彻底卸载 Chatbox（包括残留注册表和配置）。</li>
          <li>重新安装 Chatbox，然后导入之前备份的完整数据。</li>
          <li>重复上面“将 Chatbox 的单个对话导出”的流程。</li>
        </ul>
        <p>💡 小技巧：导出前可以看一眼 JSON 文件大小，如果明显偏大，说明里面可能包含多个对话。也可以用文本编辑器打开 JSON 搜索 "conversations" 看看对象数量。</p>
      </div>

      <h3>3️⃣ 为什么 Cherry Studio 官方导出的 Markdown 不能直接导入魔改版？</h3>
      <div style="margin-left: 16px;">
        <p>因为官方导出的是普通的 Markdown 格式，而魔改版需要识别 <code>:::thinking</code> 等特殊标记。如果您已经拥有原版 Cherry Studio 的对话，请直接使用官方自带的“备份与恢复”功能（设置 → 备份与恢复），这已经非常完善，无需绕道导出 Markdown。</p>
        <p><strong style="color: red;">注意：官方导出的 .md 文件【不支持】导入魔改版！</strong> 只有本工具生成的带 <code>:::thinking</code> 格式的 .md 文件才能被魔改版识别。</p>
      </div>

      <h3>4️⃣ 手动录入对话（无需任何格式知识）</h3>
      <div style="margin-left: 16px;">
        <p>切换到“手动录入”标签页，您可以：</p>
        <ul>
          <li>每组包含三个文本框：<strong>用户提问</strong>、<strong>AI思考过程（可选）</strong>、<strong>AI回答</strong>。</li>
          <li>点击每组的 <strong>“+ 在下方添加”</strong> 按钮，会在本组下方插入一组空白对话。</li>
          <li>点击 <strong>“删除本组”</strong> 可移除当前组。</li>
          <li>每组都可以折叠/展开（点击标题栏），保持界面整洁。</li>
          <li>如果思考过程为空，导出时会自动省略 <code>:::thinking</code> 块，只保留普通回答。</li>
          <li>最后点击 <strong>“保存为 Markdown 文件”</strong>，即可得到可直接导入魔改版 Cherry Studio 的 .md 文件。</li>
        </ul>
        <p>您也可以直接从网页复制对话内容，粘贴到对应的文本框里，非常方便。</p>
      </div>

      <h3>5️⃣ 免责声明</h3>
      <div style="margin-left: 16px; background: #f8f9fa; padding: 12px; border-radius: 6px;">
        <p>✅ 本项目 <strong>完全免费、开源，开源链接 https://github.com/winter-melon1145/cherry-studio-tools </strong>。<br/>
        ✅ <strong>不联网，不上传任何隐私信息</strong>，所有数据仅在本地处理。<br/>
        ✅ 如果您有安全顾虑，可以：</p>
        <ol>
          <li>下载免安装绿色包；</li>
          <li>断开网络；</li>
          <li>解压并运行转换工具和魔改版 Cherry Studio；</li>
          <li>导入完成后，删除魔改版 Cherry Studio；</li>
          <li>重启电脑，打开原版 Cherry Studio，您导入的聊天记录依然存在。</li>
        </ol>
        <p style="margin-top: 10px;"><strong>⚠️ 但请注意：备份原始数据是您的责任，本工具不对数据丢失负责。</strong></p>
      </div>

      <h3>6️⃣ 项目功能与限制</h3>
      <div style="margin-left: 16px;">
        <ul>
          <li>✅ 可将 Chatbox 的<strong>单个对话</strong>（包括所有分支）一键转化为多个特殊格式的 Markdown 文件。</li>
          <li>✅ 魔改版 Cherry Studio 支持批量导入这些 Markdown 文件，并可选择合并到同一个助手。</li>
          <li>✅ 魔改版与原版 Cherry Studio 的聊天记录完全互通——在魔改版中导入后，原版也会出现。</li>
          <li>✅ 支持带思考过程的聊天记录，导入后思考过程可以完美折叠。</li>
          <li>✅ 支持手动输入/粘贴聊天记录，思考内容可编辑。</li>
          <li>❌ 因法律原因，本工具<strong>无法直接抓取网页版聊天记录</strong>（如 DeepSeek 网页版），请手动复制粘贴到“手动录入”模块。</li>
          <li>❌ 因项目复杂程度，<strong>仅支持转换 Chatbox 导出的【单个对话】</strong>（但可自动拆分为多个分支文件）。若需导入多个不同对话，请分别导出每个对话，重复流程。</li>
          <li>❌ 转换后会丢失 AI 名称（如“GPT-4”、“Claude”等），介意者慎用。</li>
          <li>❌ 分支结构无法在文件标题上直接体现，但每个对话生成的文件夹内会附带一个 <code>分支结构.txt</code> 说明原始分支关系。</li>
          <li>⏳ 批量导入大量 Markdown 文件时可能较慢（数据库写入压力），请耐心等待。</li>
        </ul>
      </div>

      <div style="margin-top: 24px; text-align: center;">
        <button onclick="document.querySelector('.help-modal-close').click()" style="padding: 8px 20px; cursor: pointer;">关闭</button>
      </div>
    </div>
  `;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'white',
          width: 700,
          maxWidth: '90%',
          borderRadius: 12,
          padding: 24,
          maxHeight: '85%',
          overflow: 'auto',
          boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div dangerouslySetInnerHTML={{ __html: helpHTML }} />
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button className="help-modal-close" onClick={onClose} style={{ padding: '8px 20px', cursor: 'pointer' }}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;