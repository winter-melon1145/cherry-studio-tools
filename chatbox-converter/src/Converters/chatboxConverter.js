const fs = require('fs').promises;
const path = require('path');

function sanitizeFilename(name) {
  name = name.replace(/[\x00-\x1f\x7f]/g, '');
  name = name.replace(/[\\/*?:"<>|]/g, '_');
  name = name.trim().replace(/^\.+|\.+$/g, '');
  if (name.length > 100) name = name.slice(0, 100);
  return name;
}

function extractTextAndReasoning(contentParts) {
  let text = [], reasoning = [];
  for (const part of contentParts) {
    if (part.type === 'text') text.push(part.text || '');
    else if (part.type === 'reasoning') reasoning.push(part.text || '');
  }
  return { text: text.join('\n').trim(), reasoning: reasoning.join('\n').trim() };
}

function pathToMarkdown(pathMsgs, conversationName, branchIndex) {
  const lines = [`# ${conversationName} (分支 ${branchIndex})\n`];
  for (const msg of pathMsgs) {
    const role = msg.role;
    if (role === 'system') continue;
    const parts = msg.contentParts || [];
    const { text, reasoning } = extractTextAndReasoning(parts);
    if (!text && !reasoning) continue;
    if (role === 'user') {
      lines.push(`## User\n${text}\n`);
    } else if (role === 'assistant') {
      lines.push(`## Assistant\n`);
      if (reasoning) lines.push(`:::thinking\n${reasoning}\n:::\n`);
      lines.push(`${text}\n`);
    }
  }
  return lines.join('\n');
}

function buildSuccessors(messages, forksHash) {
  const msgDict = {};
  for (const msg of messages) msgDict[msg.id] = msg;

  for (const forkId in forksHash) {
    const lists = forksHash[forkId].lists || [];
    for (const lst of lists) {
      for (const bmsg of lst.messages || []) {
        msgDict[bmsg.id] = bmsg;
      }
    }
  }

  const successors = {};
  for (const id in msgDict) successors[id] = [];

  for (let i = 0; i < messages.length - 1; i++) {
    const curr = messages[i].id;
    const next = messages[i+1].id;
    if (!successors[curr].includes(next)) successors[curr].push(next);
  }

  for (const forkId in forksHash) {
    const lists = forksHash[forkId].lists || [];
    for (const lst of lists) {
      const branchMsgs = lst.messages || [];
      if (branchMsgs.length === 0) continue;
      const first = branchMsgs[0].id;
      if (!successors[forkId].includes(first)) successors[forkId].push(first);
      for (let j = 0; j < branchMsgs.length - 1; j++) {
        const curr = branchMsgs[j].id;
        const next = branchMsgs[j+1].id;
        if (!successors[curr].includes(next)) successors[curr].push(next);
      }
    }
  }

  const rootId = messages.length > 0 ? messages[0].id : null;
  return { successors, msgDict, rootId };
}

function dfsPaths(nodeId, successors, path, allPaths) {
  const newPath = path.concat(nodeId);
  const children = successors[nodeId] || [];
  if (children.length === 0) {
    allPaths.push(newPath);
  } else {
    for (const child of children) {
      dfsPaths(child, successors, newPath, allPaths);
    }
  }
}

async function exportBranches(jsonPath, outputDir) {
  const content = await fs.readFile(jsonPath, 'utf-8');
  const data = JSON.parse(content);

  let conv = null;
  for (const key in data) {
    if (key.startsWith('session:') && data[key] && typeof data[key] === 'object' && data[key].messages) {
      conv = data[key];
      break;
    }
  }
  if (!conv && data.messages) conv = data;
  if (!conv) throw new Error('未找到对话数据，请检查 JSON 结构');

  const messages = conv.messages || [];
  const forksHash = conv.messageForksHash || {};
  const conversationName = conv.threadName || conv.name || '未命名对话';

  if (messages.length === 0) throw new Error('没有消息');

  const { successors, msgDict, rootId } = buildSuccessors(messages, forksHash);
  if (!rootId) throw new Error('未找到根消息');

  const allPaths = [];
  dfsPaths(rootId, successors, [], allPaths);

  if (allPaths.length === 0) throw new Error('未找到任何路径');

  allPaths.sort((a, b) => a.length - b.length || a.join(',') - b.join(','));

  const safeName = sanitizeFilename(conversationName);
  const results = [];

  let branchCount = 0;
  for (const pathIds of allPaths) {
    const pathMsgs = pathIds.filter(id => msgDict[id] && msgDict[id].role !== 'system').map(id => msgDict[id]);
    if (pathMsgs.length === 0) continue;
    branchCount++;
    const mdContent = pathToMarkdown(pathMsgs, conversationName, branchCount);
    const outFile = path.join(outputDir, `${safeName}_分支${branchCount}.md`);
    await fs.writeFile(outFile, mdContent, 'utf-8');
    results.push(outFile);
  }

  // 生成分支结构树
  function printTree(nodeId, prefix = '', isLast = true) {
    const node = msgDict[nodeId];
    if (!node) return;
    const role = node.role || 'unknown';
    const parts = node.contentParts || [];
    const text = parts.length > 0 ? (parts[0].text || '') : '';
    const shortContent = text.slice(0, 50).replace(/\n/g, ' ');
    const line = `${prefix}${isLast ? '└─ ' : '├─ '}[${role}] ${shortContent}`;
    treeLines.push(line);
    const children = successors[nodeId] || [];
    for (let i = 0; i < children.length; i++) {
      const childId = children[i];
      const childIsLast = (i === children.length - 1);
      printTree(childId, prefix + (isLast ? '    ' : '│   '), childIsLast);
    }
  }

  const treeLines = [];
  printTree(rootId);
  const treeFile = path.join(outputDir, '分支结构.txt');
  await fs.writeFile(treeFile, treeLines.join('\n'), 'utf-8');
  results.push(treeFile);

  return results;
}

module.exports = { exportBranches };