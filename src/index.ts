/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */
import "dotenv/config";
import express from "express";
import { graphqlHTTP } from "express-graphql";
import { schema } from "./schema";
import cors from "cors";
import helmet from "helmet";

import "reflect-metadata";

import { createConnection } from "typeorm";

import { registerRequestLogger } from "./helper/request.logger";
import { logger } from "./helper/default.logger";
import { FILE_PATH_DIR } from "./config/config";
//Session
import session from "express-session";

import NotificationController from "./controller/NotificationController";
import AuthController from "./controller/AuthController";
import { WebSocketModule } from "./modules/WebSocketModel";
//Path
import path from "path";
/**
 * include i18 locale
 */
import i18n from "i18n";
import { checkJwt } from "./middleware/auth";

import routes from "./routes";
const NAMESPACE = "Index.ts";

const main = async () => {
  const ormlogging = process.env.DB_LOGGING === "true" ? true : false;
  const ormsync = process.env.DB_SYNCHRONIZE === "true" ? true : false;

  await createConnection({
    type: "mysql",
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASENAME,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    logging: ormlogging,
    synchronize: ormsync,
    entities: ["src/entities/**/*.ts", "dist/entities/**/*.js"],
    migrations: ["src/migration/**/*.ts"],
    subscribers: ["src/subscriber/**/*.ts"],
    cli: {
      entitiesDir: "src/entity",
      migrationsDir: "src/migration",
      subscribersDir: "src/subscriber",
    },
    extra: {
      connecionLimit: Number(process.env.DB_CONNECTION_LIMIT),
    },
  });

  const app = express();

  const bodyParser = require("body-parser");

  //app.use(bodyParser.json()); // application/json

  app.use(
    bodyParser.json({
      limit: "50mb",
    })
  );

  //send sale and customer report mail to bussiness admin
  NotificationController.sendreport();
  AuthController.startingCashcrontab();

  app.use(
    bodyParser.urlencoded({
      limit: "50mb",
      parameterLimit: 100000,
      extended: true,
    })
  );

  //connect session middleware
  app.use(
    session({
      secret: "secretkey",
      resave: true,
      saveUninitialized: true,
      cookie: { maxAge: 60000 },
    })
  );

  // register morgan
  registerRequestLogger(app);

  app.use(cors());
  app.use(express.json());

  /**
   * configure i18n locale
   */

  i18n.configure({
    locales: FILE_PATH_DIR.i18LocaleLanguages,
    directory: path.join(__dirname, FILE_PATH_DIR.i18LocaleDirectory),
    updateFiles: false,
  });
  app.use(express.static(`${__dirname}/files/category`));
  app.use(express.static(`${__dirname}/public`));
  app.use(express.static(`${__dirname}/files/`));
  app.use(express.static(`${__dirname}/files/products`));
  app.use(express.static(`${__dirname}/files/onlineOrders/order`));
  app.use(express.static(`${__dirname}/files/onlineOrders/aboutUs`));
  app.use(express.static(`${__dirname}/files/onlineOrders/headerFooter`));
  app.use(express.static(`${__dirname}/files/onlineOrders/homePage`));
  app.use(express.static(`${__dirname}/files/onlineOrders/icon`));
  app.use(express.static(`${__dirname}/files/onlineOrders/tableReservation`));
  app.use(express.static(`${__dirname}/files/onlineOrders/weekendSpecial`));
  app.use(express.static(`${__dirname}/files/onlineOrders/kotnotification`));

  app.use("/epos", function (req, res) {
    //res.sendFile(__dirname + "/public/epos/index.html");
  });
  app.use("/super", function (req, res) {
    res.sendFile(__dirname + "/public/super/index.html");
  });

  app.use(i18n.init);
  const i18nMiddleware = require("./middleware/i18n");
  app.use(i18nMiddleware);

  app.use(helmet());
  //auth middleware
  app.use(checkJwt);

  //Graphql initialization
  app.use(
    "/graphql",
    graphqlHTTP((req, res, graphQLParams) => {
      return {
        schema,
        graphiql: true,
        context: {
          contextReq: res,
        },
        ustomFormatErrorFn: (error: any) => {
          // Log the error
          console.error("GraphQL Error:", error);

          // Customize the error response
          const statusCode =
            error.originalError && error.originalError.statusCode
              ? error.originalError.statusCode
              : 500; // Internal Server Error status code
          const errorCode =
            error.originalError && error.originalError.code
              ? error.originalError.code
              : "INTERNAL_SERVER_ERROR"; // "INTERNAL_SERVER_ERROR"; // Custom error code
          const errorMessage = error.message || "An unexpected error occurred.";

          // Return the custom error response
          return {
            message: errorMessage,
            statusCode,
            errorCode,
          };
        },
      };
    })
  );

  const port: Number = Number(process.env.PORT) || 3000;
  app.use(routes);

  const server = app.listen(port, () => {
    console.log(`server is running on port ${port}`);
    logger.info("INDEX", "server is running on port ", port);
  });
  const socket = WebSocketModule.getInstance();
  socket.setupWebSocket(server);
};

main().catch((err) => {
  console.log(err);
});
