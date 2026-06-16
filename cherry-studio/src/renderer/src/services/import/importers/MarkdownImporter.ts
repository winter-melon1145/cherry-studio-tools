import { loggerService } from '@logger'
import i18n from '@renderer/i18n'
import type { Topic } from '@renderer/types'
import {
  AssistantMessageStatus,
  type MainTextMessageBlock,
  type Message,
  MessageBlockStatus,
  MessageBlockType,
  UserMessageStatus,
} from '@renderer/types/newMessage'
import { uuid } from '@renderer/utils'
import { createThinkingBlock } from '@renderer/utils/messageUtils/create'
import type { ConversationImporter, ImportResult } from '../types'
import type { ParseOptions } from '../types';  // 根据实际路径调整

const logger = loggerService.withContext('MarkdownImporter')

export class MarkdownImporter implements ConversationImporter {
  readonly name = 'Markdown'
  readonly emoji = '📝'

  validate(fileContent: string): boolean {
    const hasUser = /##\s*User/i.test(fileContent)
    const hasAssistant = /##\s*Assistant/i.test(fileContent)
    return hasUser && hasAssistant
  }

  async parse(fileContent: string, assistantId: string, options?: ParseOptions): Promise<ImportResult> {
    logger.info('Starting Markdown import...')
    const parsedMessages = this.parseMessages(fileContent)
    if (parsedMessages.length === 0) {
      throw new Error('No valid messages found in Markdown file')
    }

    const topicId = uuid()
    const now = new Date().toISOString()
    const messages: Message[] = []
    const allBlocks: any[] = []

    for (const pm of parsedMessages) {
      const messageId = uuid()
      const messageBlocks: string[] = []

      if (pm.reasoning?.trim()) {
        const thinkingBlock = createThinkingBlock(messageId, pm.reasoning, {
          status: MessageBlockStatus.SUCCESS,
          createdAt: now,
          updatedAt: now,
        })
        messageBlocks.push(thinkingBlock.id)
        allBlocks.push(thinkingBlock)
      }

      const textBlockId = uuid()
      const textBlock: MainTextMessageBlock = {
        id: textBlockId,
        messageId,
        type: MessageBlockType.MAIN_TEXT,
        content: pm.content,
        createdAt: now,
        updatedAt: now,
        status: MessageBlockStatus.SUCCESS,
      }
      messageBlocks.push(textBlockId)
      allBlocks.push(textBlock)

      const message: Message = {
        id: messageId,
        role: pm.role,
        assistantId,
        topicId,
        createdAt: now,
        updatedAt: now,
        status: pm.role === 'user' ? UserMessageStatus.SUCCESS : AssistantMessageStatus.SUCCESS,
        blocks: messageBlocks,
      }

      messages.push(message)
    }

     // 使用传入的 topicName，如果没有则使用默认值
      const topicName = options?.topicName || i18n.t('import.markdown.default_topic_name', 'Markdown Import');
    
      const topic: Topic = {
        id: topicId,
        assistantId,
        name: topicName,                      // 关键改动：使用变量
        createdAt: now,
        updatedAt: now,
        messages,
        isNameManuallyEdited: true,
      };
    
      return { topics: [topic], messages, blocks: allBlocks };
    }

  private parseMessages(content: string): Array<{ role: 'user' | 'assistant'; content: string; reasoning?: string }> {
    const messages: Array<{ role: 'user' | 'assistant'; content: string; reasoning?: string }> = []
    const lines = content.split(/\r?\n/)
    let currentRole: 'user' | 'assistant' | null = null
    let currentMain: string[] = []
    let currentThinking: string[] = []
    let inThinkingBlock = false

    for (const line of lines) {
      const trimmed = line.trim()
      const headerMatch = trimmed.match(/^(##|###)\s+(User|Assistant)$/i)
      if (headerMatch) {
        if (currentRole && (currentMain.length > 0 || currentThinking.length > 0)) {
          messages.push({
            role: currentRole,
            content: currentMain.join('\n').trim(),
            reasoning: currentThinking.join('\n').trim() || undefined,
          })
        }
        currentRole = headerMatch[2].toLowerCase() as 'user' | 'assistant'
        currentMain = []
        currentThinking = []
        inThinkingBlock = false
        continue
      }

      if (!currentRole) continue

      if (trimmed === ':::thinking') {
        inThinkingBlock = true
        continue
      }
      if (trimmed === ':::') {
        inThinkingBlock = false
        continue
      }

      if (inThinkingBlock) {
        currentThinking.push(line)
      } else {
        currentMain.push(line)
      }
    }

    if (currentRole && (currentMain.length > 0 || currentThinking.length > 0)) {
      messages.push({
        role: currentRole,
        content: currentMain.join('\n').trim(),
        reasoning: currentThinking.join('\n').trim() || undefined,
      })
    }

    return messages
  }
}