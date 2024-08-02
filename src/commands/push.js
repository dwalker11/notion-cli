import { Client } from "@notionhq/client"
import chalk from "chalk"
import ora from "ora"
import ProgressBar from "ora-progress-bar"

const notion = new Client({ auth: process.env.NOTION_API_KEY })

async function getInputFromFile() {
  //
}

async function getInputFromStdin() {
  let text = ""

  if (process.stdin.isTTY) {
    console.log(chalk.blue("Enter tasks:"))
    console.log("(Press Ctrl+D to complete input)")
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

function processInput(rawInput) {
  const spinner = ora("Processing input").start()
  const tasks = rawInput.split("\n").slice(0, -1)
  spinner.succeed(chalk.green("Processed input"))
  return tasks
}

async function uploadTasks(tasks) {
  const progressBar = new ProgressBar("Uploading tasks to Notion", tasks.length)

  const requests = tasks.map((task) => pushToNotion(progressBar, task))
  const results = await Promise.allSettled(requests)
  const errors = results.filter(({ status }) => status === "rejected")

  if (errors.length > 0) {
    progressBar.fail(
      chalk.red(`Failed to upload ${errors.length}/${tasks.length} tasks`)
    )
    return
  }

  console.log(chalk.green("Uploaded all tasks"))
}

async function pushToNotion(progressBar, task) {
  try {
    const res = await notion.pages.create({
      parent: {
        database_id: process.env.NOTION_DATABASE_ID,
      },
      properties: {
        Name: {
          title: [
            {
              text: {
                content: task,
              },
            },
          ],
        },
      },
    })

    progressBar.progress()
    // console.log(res)

    return res
  } catch (err) {
    // console.error(err)
    return Promise.reject(err)
  }
}

export default async function run() {
  let rawInput
  // if file then read from file
  rawInput = await getInputFromStdin()
  // else read fron stdin
  const tasks = processInput(rawInput)
  uploadTasks(tasks)
}
