import chalk from "chalk"
import Conf from "conf"
import ProgressBar from "ora-progress-bar"

const config = new Conf({ projectName: "notion-gtd" })

export function getApiKeys() {
  return config.get("api_keys")
}

export async function concurrentWithProgress(initialMessage, promises) {
  const progressBar = new ProgressBar(initialMessage, promises.length)

  const augmentPromise = (p) =>
    p.then((res) => {
      const [err] = res
      if (!err) {
        progressBar.progress()
      }
      return res
    })

  const results = await concurrent(promises.map(augmentPromise))
  const { failed: failedResults } = results

  if (failedResults.length) {
    progressBar.fail(
      chalk.red(
        `Failed to upload ${failedResults.length}/${tasks.length} tasks`
      )
    )
  }

  return results
}

export const concurrent = async (promises) => {
  const results = await Promise.allSettled(promises)

  return results.reduce(
    (partitionedResults, result) => {
      if (result.status === "rejected") {
        partitionedResults.failed.push(result)
      } else {
        partitionedResults.fulfilled.push(result)
      }

      return partitionedResults
    },
    { failed: [], fulfilled: [] }
  )
}

export const formatDate = (date) => {
  const formattedDate = date.toISOString()
  return formattedDate.slice(0, formattedDate.indexOf("T"))
}
