/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */
import mysql from "mysql2";

const params = {
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "jose",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_DATABASENAME || "pos",
};

const Connect = async () =>
  new Promise<mysql.Pool>((resolve, reject) => {
    const connectionPool = mysql.createPool(params);

    connectionPool.getConnection((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(connectionPool);
    });
  });

const Query = async (connectionPool: mysql.Pool, query: string) =>
  new Promise((resolve, reject) => {
    connectionPool.query(query, (error, result) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(result);
    });
  });

const Execute = async (
  connectionPool: mysql.Pool,
  query: string,
  params: string[]
) =>
  new Promise((resolve, reject) => {
    connectionPool.execute(query, params, (error, result) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(result);
    });
  });

export { Connect, Query, Execute };
