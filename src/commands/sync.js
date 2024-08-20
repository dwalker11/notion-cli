import chalk from "chalk"
import ora from "ora"
import db from "../db.js"
import notion, { extractStatus, extractTitle } from "../libs/notion.js"
import todoist from "../libs/todoist.js"
import { concurrent, concurrentWithProgress } from "../utils.js"

export default async function run(date) {
  const conn = db.getConnection()
  const recentTasks = await db.getIncompleteTasks(conn)

  if (recentTasks.length) {
    await clearTodoistTasks(conn, recentTasks)
  }

  const tasks = await fetchTasks(date)
  await uploadTasksToTodoist(conn, date, tasks)

  conn.close((err) => {
    if (err) {
      return console.error(err)
    }
    console.info(chalk.green("All done!"))
  })
}

async function clearTodoistTasks(conn, recentTasks) {
  const spinner = ora(
    `Clearing ${recentTasks.length} completed tasks from Notion`
  ).start()

  const doAThing = async (task) => {
    const [err, value] = await notion.fetchTask(task.notion_id)
    if (!err) {
      task.status = extractStatus(value, "Status")
    }
    return task
  }

  const results = await concurrent(recentTasks.map(doAThing))

  for (const { value: task } of results.fulfilled) {
    if (task.status !== notion.COMPLETE_STATUS) {
      continue
    }

    const [err] = todoist.completeTask(task.todoist_id)

    if (!err) {
      db.completeTask(conn, task.id)
    }
  }

  spinner.succeed(chalk.green("Done"))
}

async function fetchTasks(date) {
  const spinner = ora(`Fetching tasks from Notion`).start()

  const [err, tasks] = await notion.fetchTasksForDate(date)

  if (err) {
    spinner.fail(chalk.red("Unable to fetch tasks"))
    return []
  }

  const something = tasks.map((task) => ({
    name: extractTitle(task, "Name"),
    notionId: task.id,
  }))

  spinner.succeed(chalk.green("Done"))

  return something
}

async function uploadTasksToTodoist(conn, date, tasks) {
  if (!tasks.length) {
    console.warn(chalk.yellow(`There are no tasks to sync`))
    return
  }

  const promisifyAThing = async (task) => {
    const [err, todoItem] = await todoist.createTask(date, task.name)

    if (!err) {
      db.saveTask(conn, task.name, task.notionId, todoItem.id) // This is not a promise!
    }

    return [err, todoItem]
  }

  const results = await concurrentWithProgress(
    "Pushing tasks to Todoist",
    tasks.map(promisifyAThing)
  )

  return results
}
