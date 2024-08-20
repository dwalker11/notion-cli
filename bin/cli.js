#! /usr/bin/env node

import chalk from "chalk"
import { Command } from "commander"
import pushToNotion from "../src/commands/push.js"
import syncTasks from "../src/commands/sync.js"
import clearTasks from "../src/commands/clear.js"
import setConfig from "../src/commands/config.js"

const program = new Command()

program
  .name("notion-gtd")
  .description(
    "A CLI tool for managing tasks by creating, syncing, and clearing them between Notion and Todoist."
  )
  .version("0.1.0")

program
  .command("push")
  .description("Creates new tasks in Notion.")
  .option("-f, --file <path>", "file path to read from")
  .action((options) => {
    const filePath = options.file
    pushToNotion(filePath)
  })

program
  .command("sync")
  .description(
    "Synchronizes tasks between Notion and Todoist."
  )
  // .option("-d, --date <mm/dd/yy>", "date")
  .action(() => {
    const date = new Date()
    syncTasks(date).catch((err) => console.error(chalk.red(err)))
  })

program
  .command("clear")
  .description("Completes tasks in Notion based on their status in Todoist.")
  .action(() => {
    clearTasks().catch((err) => console.error(chalk.red(err)))
  })

program
  .command("config")
  .description("Saves the API tokens for Notion and Todoist.")
  .action(() => {
    setConfig().catch((err) => console.error(chalk.red(err)))
  })

program.parse()
