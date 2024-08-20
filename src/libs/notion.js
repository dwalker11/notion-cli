import { Client } from "@notionhq/client"
import { formatDate, getApiKeys } from "../utils.js"

const { notion: authToken } = getApiKeys()
const notion = new Client({ auth: authToken })

const INBOX_ID = "89380c3cf7e6475ca3506e72bf7c8393"
const NEXT_ACTIONS_ID = "3f29885b390e40c4a3832557f09bfc10"
const COMPLETE_STATUS = "Complete 🙌"

export async function fetchTasksForDate(date) {
  let tasks

  try {
    const response = await notion.databases.query({
      database_id: NEXT_ACTIONS_ID,
      filter: {
        property: "Due Date",
        date: { equals: formatDate(date) },
      },
    })

    // console.log(response)
    tasks = response.results
  } catch (err) {
    console.error(err)
    return [err, null]
  }

  return [null, tasks]
}

export async function fetchTask(id) {
  let task

  try {
    task = await notion.pages.retrieve({ page_id: id })

    // console.log(task)
  } catch (err) {
    console.error(err)
    return [err, null]
  }

  return [null, task]
}

export async function createTask(task) {
  let response

  try {
    response = await notion.pages.create({
      parent: {
        database_id: INBOX_ID,
      },
      properties: {
        Name: {
          title: [{ text: { content: task } }],
        },
      },
    })

    // console.log(response)
  } catch (err) {
    console.error(err)
    return [err, null]
  }

  return [null, response]
}

export async function completeTask(id) {
  let response

  try {
    response = await notion.pages.update({
      page_id: id,
      properties: { Status: COMPLETE_STATUS },
    })

    console.log(response)
  } catch (err) {
    console.error(err)
    return [err, null]
  }

  return [null, response]
}

export function extractTitle(task, property) {
  const [name] = task.properties[property].title
  return name.plain_text
}

export function extractStatus(task, property) {
  return task.properties[property].status.name
}

export default {
  COMPLETE_STATUS,
  fetchTask,
  fetchTasksForDate,
  createTask,
  completeTask,
}
