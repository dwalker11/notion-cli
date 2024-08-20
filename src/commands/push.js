import chalk from "chalk"
import ora from "ora"
import { readFileSync } from "node:fs"
import { isAbsolute, resolve } from "node:path"
import notion from "../libs/notion.js"
import { concurrentWithProgress } from "../utils.js"

export default async function run(filePath) {
  const rawInput = await getInput(filePath)

  if (rawInput.length === 0) {
    console.warn(chalk.yellow("There are no tasks to upload"))
    process.exit(1)
  }

  const spinner = ora("Processing input").start()
  const tasks = rawInput.split("\n").slice(0, -1)
  spinner.succeed(chalk.green("Processed input"))

  if (tasks.length === 0) {
    console.warn(chalk.yellow("There are no tasks to upload"))
    process.exit(1)
  }

  concurrentWithProgress(
    "Uploading tasks to Notion",
    tasks.map(notion.createTask)
  )

  console.info(chalk.green("Done"))
}

async function getInput(filePath) {
  try {
    return filePath ? getInputFromFile(filePath) : getInputFromStdin()
  } catch (err) {
    console.error(err)
    return ""
  }
}

function getInputFromFile(filePath) {
  const path = isAbsolute(filePath) ? filePath : resolve(filePath)
  console.info(chalk.blue(`Fetching input from file: ${path}`))
  return readFileSync(path, "utf-8")
}

function getInputFromStdin() {
  let text = ""

  if (process.stdin.isTTY) {
    console.info(chalk.blue("Enter tasks:"))
    console.info("(Press Ctrl+D to complete input)")
  }

  return new Promise((resolve, reject) => {
    process.stdin.setEncoding("utf-8")

    process.stdin.on("data", (chunk) => {
      text += chunk
    })

    process.stdin.on("end", () => {
      resolve(text)
    })

    process.stdin.on("error", (err) => {
      reject(err)
    })
  })
}
