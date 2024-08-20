import chalk from "chalk"
import fs from "node:fs"
import path from "node:path"
import sqlite3 from "sqlite3"

const DB_PATH = path.join(import.meta.dirname, "..", "db", "tasks.db")

export function getConnection() {
  const { Database } = sqlite3

  if (fs.existsSync(DB_PATH)) {
    return new Database(DB_PATH)
  }

  const db = new Database(DB_PATH, (err) => {
    if (err) {
      console.error(chalk.red(`Error: ${err.message}`))
      return
    }

    createTable(db)
  })
  // console.log("Connection with SQLite has been established");

  return db
}

export function getIncompleteTasks(db) {
  const sql = `SELECT * FROM tasks WHERE is_complete IS FALSE`

  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => {
      if (err) {
        reject(err)
      } else {
        resolve(rows)
      }
    })
  })
}

export function saveTask(db, name, notionId, todoistId) {
  const sql = `INSERT INTO tasks (name, notion_id, todoist_id) VALUES (?, ?, ?)`

  db.run(sql, [name, notionId, todoistId], (err) => {
    if (err) {
      console.error(chalk.red(`Error: ${err.message}`))
    }
    // console.log(`Row ${id} has been updated`);
  })
}

export function completeTask(db, id) {
  const sql = `UPDATE tasks SET is_complete = TRUE WHERE id = ?`

  db.run(sql, [id], (err) => {
    if (err) {
      console.error(chalk.red(`Error: ${err.message}`))
    }
    // console.log(`Row ${id} has been updated`);
  })
}

function createTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      notion_id TEXT,
      todoist_id TEXT,
      is_complete INTEGER DEFAULT 0
    );
  `)
}

export default {
  getConnection,
  getIncompleteTasks,
  saveTask,
  completeTask,
}
