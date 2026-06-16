import { ChatGPTImporter } from './ChatGPTImporter'
import { MarkdownImporter } from './MarkdownImporter'

/**
 * Export all available importers
 */
export { ChatGPTImporter, MarkdownImporter }

/**
 * Registry of all available importers
 * Add new importers here as they are implemented
 */
export const availableImporters = [new ChatGPTImporter(), new MarkdownImporter()] as const