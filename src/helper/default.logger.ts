/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */
import { configure, getLogger } from "log4js";
import { environment } from "../config/environment";

// appenders
configure({
  appenders: {
    console: { type: "stdout", layout: { type: "colored" } },
    dateFile: {
      type: "dateFile",
      filename: `${environment.logDir}/${environment.logFile}`,
      layout: { type: "basic" },
      compress: true,
      daysToKeep: 14,
      keepFileExt: true,
    },
  },
  categories: {
    default: {
      appenders: ["console", "dateFile"],
      level: environment.logLevel,
    },
  },
});

// fetch logger and export
export const logger = getLogger();
