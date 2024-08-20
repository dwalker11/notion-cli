import { input } from "@inquirer/prompts"
import chalk from "chalk"
import Conf from "conf"

const config = new Conf({ projectName: "notion-gtd" })

export default async function run() {
  let answer

  answer = await input({ message: "Enter your Notion API key" })
  config.set("api_keys.notion", answer)

  answer = await input({ message: "Enter your Todoist API key" })
  config.set("api_keys.todoist", answer)

  console.info(chalk.green("All done"))
}
