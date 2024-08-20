import chalk from "chalk"
import ora from "ora"
import db from "../db.js"
import notion from "../libs/notion.js"
import todoist from "../libs/todoist.js"
import { concurrentWithProgress } from "../utils.js"

export default async function run() {
  const conn = db.getConnection()
  const tasks = await db.getIncompleteTasks(conn)

  const completedTasks = await getTodoistCompletedTasks(tasks)
  await updateTasksInNotion(conn, completedTasks)

  conn.close((err) => {
    if (err) {
      return console.error(err)
    }
    console.info(chalk.green("All done!"))
  })
}

async function getTodoistCompletedTasks(tasks) {
  if (!tasks.length) {
    return []
  }

  const spinner = ora(`Fetching completed tasks from Todoist`).start()

  // TODO: create an object of todoist_id => task
  const x = tasks.reduce((a, t) => {
    a[t.todoist_id] = t
    return a
  }, {})

  const [err, todoItems] = await todoist.fetchTasks(Object.keys(x))

  if (err) {
    return []
  }

  const completedTasks = todoItems.reduce((results, item) => {
    if (!item.isCompleted) {
      return results
    }

    // TODO: get task for todoist_id then create an object with the properties: id, notionId, todoistId
    const y = x[item.id]
    const task = {
      id: y.id,
      notionId: y.notion_id,
      todoistId: y.todoist_id,
    }

    return [...results, task]
  }, [])

  spinner.succeed(chalk.green("Done"))

  return completedTasks
}

async function updateTasksInNotion(conn, tasks) {
  if (!tasks.length) {
    console.warn(chalk.yellow(`There are no tasks to clear`))
    return
  }

  const doAThing = async (task) => {
    const [err, value] = await notion.completeTask(task.notionId)

    if (!err) {
      db.completeTask(conn, task.id)
    }

    return [err, value]
  }

  const results = await concurrentWithProgress(
    "Updating completed tasks in Notion",
    tasks.map(doAThing)
  )

  return results
}
