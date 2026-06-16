import { ImportService } from '@renderer/services/import'
import { Alert, Checkbox, Modal, Progress, Space, Spin } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { TopView } from '../TopView'

interface PopupResult {
  success?: boolean
}

interface Props {
  resolve: (data: PopupResult) => void
}

const PopupContainer: React.FC<Props> = ({ resolve }) => {
  const [open, setOpen] = useState(true)
  const [selecting, setSelecting] = useState(false)
  const [importing, setImporting] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, fileName: '' })
  const [mergeIntoOne, setMergeIntoOne] = useState(true)
  const { t } = useTranslation()

  const onOk = async () => {
    setSelecting(true)
    try {
      const files = await new Promise<File[]>((resolveFile) => {
        const input = document.createElement('input')
        input.type = 'file'
        input.multiple = true
        input.accept = '.json,.md'
        input.onchange = () => {
          resolveFile(Array.from(input.files || []))
        }
        input.click()
      })

      setSelecting(false)
      if (files.length === 0) return

      setImporting(true)

      let targetAssistantId: string | undefined = undefined
      let successCount = 0
      let failCount = 0

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress({ current: i + 1, total: files.length, fileName: file.name });
        try {
          const fileContent = await file.text();
          const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, ''); // 去掉扩展名
      
          // 构建导入选项，始终传入 topicName
          const importOptions: any = {
            topicName: fileNameWithoutExt
          };
          if (mergeIntoOne && targetAssistantId) {
            importOptions.assistantId = targetAssistantId;
          }
      
          const result = await ImportService.importConversations(fileContent, importOptions);
      
          if (result.success) {
            successCount++;
            if (mergeIntoOne && !targetAssistantId && result.assistant) {
              targetAssistantId = result.assistant.id;
            }
          } else {
            failCount++;
            console.error(`导入失败: ${file.name}`, result.error);
          }
        } catch (err) {
          failCount++;
          console.error(`导入异常: ${file.name}`, err);
        }
      }

      window.toast.success(
        mergeIntoOne && successCount > 0
          ? t('import.batch_result_merged', {
              success: successCount,
              fail: failCount,
              total: files.length,
              defaultValue: `导入完成：成功 ${successCount} 个，失败 ${failCount} 个（已合并到同一个助手）`
            })
          : t('import.batch_result', {
              success: successCount,
              fail: failCount,
              total: files.length,
              defaultValue: `导入完成：成功 ${successCount} 个，失败 ${failCount} 个`
            })
      )
      setOpen(false)
    } catch (error) {
      console.error(error)
      window.toast.error(t('import.error.unknown'))
      setOpen(false)
    } finally {
      setSelecting(false)
      setImporting(false)
      setProgress({ current: 0, total: 0, fileName: '' })
    }
  }

  const onCancel = () => setOpen(false)
  const onClose = () => resolve({})

  ImportPopup.hide = onCancel

  return (
    <Modal
      title={t('import.title', 'Import Conversations')}
      open={open}
      onOk={onOk}
      onCancel={onCancel}
      afterClose={onClose}
      okText={t('import.button', 'Select Files')}
      okButtonProps={{ disabled: selecting || importing, loading: selecting }}
      cancelButtonProps={{ disabled: selecting || importing }}
      maskClosable={false}
      transitionName="animation-move-down"
      centered>
      {!selecting && !importing && (
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>{t('import.description', 'Import conversations from ChatGPT JSON or Markdown files (multiple files supported)')}</div>
          <Checkbox checked={mergeIntoOne} onChange={(e) => setMergeIntoOne(e.target.checked)}>
            {t('import.merge_into_one', 'Merge all conversations into a single assistant')}
          </Checkbox>
          <Alert
            message={t('import.help.title', 'How to export')}
            description={
              <div>
                <p>{t('import.help.chatgpt', 'For ChatGPT: Export your conversations from ChatGPT settings as JSON.')}</p>
                <p>{t('import.help.markdown', 'For Markdown: Use format with ## User / ## Assistant headers and optional :::thinking block.')}</p>
                <p>{t('import.help.multi', 'You can select multiple files at once.')}</p>
              </div>
            }
            type="info"
            showIcon
            style={{ marginTop: 12 }}
          />
        </Space>
      )}
      {selecting && (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>{t('import.selecting', 'Selecting files...')}</div>
        </div>
      )}
      {importing && (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <Progress
            percent={Math.floor((progress.current / progress.total) * 100)}
            status="active"
            strokeColor="var(--color-primary)"
            showInfo={true}
          />
          <div style={{ marginTop: 16 }}>
            {t('import.batch_progress', 'Importing')} {progress.current}/{progress.total} ({progress.fileName})
          </div>
        </div>
      )}
    </Modal>
  )
}

const TopViewKey = 'ImportPopup'

export default class ImportPopup {
  static topviewId = 0
  static hide() { TopView.hide(TopViewKey) }
  static show() {
    return new Promise<PopupResult>((resolve) => {
      TopView.show(
        <PopupContainer resolve={(v) => { resolve(v); TopView.hide(TopViewKey) }} />,
        TopViewKey
      )
    })
  }
}