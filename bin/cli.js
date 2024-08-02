#! /usr/bin/env node

import "dotenv/config"
import meow from "meow"
import pushToNotion from "../src/commands/push.js"

pushToNotion()
