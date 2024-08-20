import { TodoistApi } from "@doist/todoist-api-typescript"
import { getApiKeys, formatDate } from "../utils.js"

const { todoist: authToken } = getApiKeys()
const todoist = new TodoistApi(authToken)

export async function fetchTasks(ids) {
  let tasks

  try {
    tasks = await todoist.getTasks({ ids })
    console.log(tasks)
  } catch (err) {
    console.error(err)
    return [err, null]
  }

  return [null, tasks]
}

export async function createTask(date, name) {
  let task

  try {
    task = await todoist.addTask({
      content: name,
      due_date: formatDate(date),
    })

    // console.log(task)
  } catch (err) {
    console.error(err)
    return [err, null]
  }

  return [null, task]
}

export async function completeTask(id) {
  let response

  try {
    response = await todoist.closeTask({ id })
    console.log(response)
  } catch (err) {
    console.error(err)
    return [err, null]
  }

  return [null, response]
}

export default {
  fetchTasks,
  createTask,
  completeTask,
}
