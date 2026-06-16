import { loggerService } from '@logger'
import i18n from '@renderer/i18n'
import store from '@renderer/store'
import { addAssistant } from '@renderer/store/assistants'
import type { Assistant } from '@renderer/types'
import { uuid } from '@renderer/utils'

import { DEFAULT_ASSISTANT_SETTINGS } from '../AssistantService'
import { availableImporters } from './importers'
import type { ConversationImporter, ImportResponse } from './types'
import { saveImportToDatabase } from './utils/database'

const logger = loggerService.withContext('ImportService')

class ImportServiceClass {
  private importers: Map<string, ConversationImporter> = new Map()

  constructor() {
    for (const importer of availableImporters) {
      this.importers.set(importer.name.toLowerCase(), importer)
      logger.info(`Registered importer: ${importer.name}`)
    }
  }

  getImporters(): ConversationImporter[] {
    return Array.from(this.importers.values())
  }

  getImporter(name: string): ConversationImporter | undefined {
    return this.importers.get(name.toLowerCase())
  }

  detectImporter(fileContent: string): ConversationImporter | null {
    for (const importer of this.importers.values()) {
      if (importer.validate(fileContent)) {
        logger.info(`Detected importer: ${importer.name}`)
        return importer
      }
    }
    logger.warn('No matching importer found for file content')
    return null
  }

  /**
   * Import conversations from file content
   * @param fileContent - Raw file content (JSON or Markdown)
   * @param options - Optional parameters
   * @param options.importerName - Force a specific importer name
   * @param options.assistantId - Provide existing assistant ID to reuse (prevents creating a new assistant)
   */
      async importConversations(
      fileContent: string,
      options?: { importerName?: string; assistantId?: string; topicName?: string }
    ): Promise<ImportResponse>{
    try {
      logger.info('Starting import...')

      let importer: ConversationImporter | null = null

      if (options?.importerName) {
        const foundImporter = this.getImporter(options.importerName)
        if (!foundImporter) {
          return {
            success: false,
            topicsCount: 0,
            messagesCount: 0,
            error: `Importer "${options.importerName}" not found`
          }
        }
        importer = foundImporter
      } else {
        importer = this.detectImporter(fileContent)
        if (!importer) {
          return {
            success: false,
            topicsCount: 0,
            messagesCount: 0,
            error: i18n.t('import.error.unsupported_format', { defaultValue: 'Unsupported file format' })
          }
        }
      }

      if (!importer.validate(fileContent)) {
        return {
          success: false,
          topicsCount: 0,
          messagesCount: 0,
          error: i18n.t('import.error.invalid_format', { defaultValue: `Invalid ${importer.name} format` })
        }
      }

      // Determine assistant ID
      let assistantId: string
      let shouldCreateAssistant = false
      if (options?.assistantId) {
        assistantId = options.assistantId
        logger.info(`Reusing existing assistant: ${assistantId}`)
      } else {
        assistantId = uuid()
        shouldCreateAssistant = true
        logger.info(`Creating new assistant with ID: ${assistantId}`)
      }

      // Parse conversations
      // 在 importConversations 方法中
      const result = await importer.parse(fileContent, assistantId, { topicName: options?.topicName });

      // 如果复用了 assistantId，强制将所有 topics 的 assistantId 设置为该 ID
      if (options?.assistantId) {
        result.topics.forEach(topic => {
          topic.assistantId = options.assistantId!
        })
      }

      // ========== 关键修复：将 messages 归类到对应的 topic 对象中 ==========
      const topicMap = new Map<string, any>()
      for (const topic of result.topics) {
        const topicCopy = { ...topic, messages: [] }
        topicMap.set(topic.id, topicCopy)
      }
      for (const message of result.messages) {
        const topic = topicMap.get(message.topicId)
        if (topic) {
          topic.messages.push(message)
        } else {
          logger.warn(`Message ${message.id} has unknown topicId ${message.topicId}, skipping`)
        }
      }
      const finalTopics = Array.from(topicMap.values())
      result.topics = finalTopics
      // ================================================================

      // Save to database
      await saveImportToDatabase(result)
      // 如果是复用模式，更新 store 中的 assistant.topics
    if (options?.assistantId) {
      const currentAssistant = store.getState().assistants.assistants.find(a => a.id === assistantId);
      if (currentAssistant) {
        const updatedAssistant = {
          ...currentAssistant,
          topics: [...currentAssistant.topics, ...result.topics]
        };
        store.dispatch({ type: 'assistants/updateAssistant', payload: updatedAssistant });
      }
    }

      let assistant: Assistant | undefined
      if (shouldCreateAssistant) {
        const importerKey = `import.${importer.name.toLowerCase()}.assistant_name`
        assistant = {
          id: assistantId,
          name: i18n.t(importerKey, { defaultValue: `${importer.name} Import` }),
          emoji: importer.emoji,
          prompt: '',
          topics: result.topics,
          messages: [],
          type: 'assistant',
          settings: DEFAULT_ASSISTANT_SETTINGS
        }
        store.dispatch(addAssistant(assistant))
        logger.info(`New assistant created: ${assistant.name}`)
      } else {
        assistant = store.getState().assistants.assistants.find(a => a.id === assistantId)
      }

      logger.info(`Import completed: ${result.topics.length} conversations, ${result.messages.length} messages`)

      return {
        success: true,
        assistant,
        topicsCount: result.topics.length,
        messagesCount: result.messages.length
      }
    } catch (error) {
      logger.error('Import failed:', error as Error)
      return {
        success: false,
        topicsCount: 0,
        messagesCount: 0,
        error: error instanceof Error ? error.message : i18n.t('import.error.unknown', { defaultValue: 'Unknown error' })
      }
    }
  }

  /**
   * Import ChatGPT conversations (backward compatibility)
   * @deprecated Use importConversations() instead
   */
  async importChatGPTConversations(fileContent: string): Promise<ImportResponse> {
    return this.importConversations(fileContent, { importerName: 'chatgpt' })
  }
}

export const ImportService = new ImportServiceClass()
export const importChatGPTConversations = (fileContent: string) => ImportService.importChatGPTConversations(fileContent)