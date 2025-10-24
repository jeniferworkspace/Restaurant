/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>,  Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID, GraphQLString } from "graphql";
import { ps_m_users } from "../../entities/usersEntity";
import { ps_m_customers } from "../../entities/customersEntity";
import { usersType } from "../../schema/typedefs/users";
import { MessageType } from "../typedefs/messages";
import { getManager } from "typeorm";
var CryptoJS = require("crypto-js");
//get all users
export const GET_ALLUSERS = {
  type: new GraphQLList(usersType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    user_from: { type: GraphQLString },
    date_from: { type: GraphQLString },
    date_to: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, business_id, outlet_id, user_from, date_from, date_to } = args;
    const entityManager = getManager();
    let is_active = "1";

    try {
      let users;
      let dateCondition = "";
      if (date_from && date_to) {
        dateCondition = ` BETWEEN '${date_from}' AND '${date_to}' `;
      } else {
        dateCondition = ` = CURDATE() `;
      }
      let user_sql = `SELECT 
                        u.*,
                        MIN(l.in_time) as first_checkin,
                        (SELECT in_time FROM ps_m_user_att_logs WHERE user_id = u.id AND DATE(c_ts) ${dateCondition} AND in_status='1' ORDER BY id DESC LIMIT 1) as last_checkin,
                        (SELECT out_time FROM ps_m_user_att_logs WHERE user_id = u.id AND DATE(c_ts) ${dateCondition} AND type='out' ORDER BY id DESC LIMIT 1) as last_checkout,
                        (SELECT type FROM ps_m_user_att_logs WHERE user_id = u.id AND DATE(c_ts) ${dateCondition} ORDER BY id DESC LIMIT 1) as type,
                        (SELECT in_mode FROM ps_m_user_att_logs WHERE user_id = u.id AND DATE(c_ts) ${dateCondition} ORDER BY id DESC LIMIT 1) as in_mode,
                        (SELECT out_mode FROM ps_m_user_att_logs WHERE user_id = u.id AND DATE(c_ts) ${dateCondition} ORDER BY id DESC LIMIT 1) as out_mode,
                        (SELECT break_mode FROM ps_m_user_att_logs WHERE user_id = u.id AND DATE(c_ts) ${dateCondition} ORDER BY id DESC LIMIT 1) as break_mode,
                        (SELECT break_start FROM ps_m_user_att_logs WHERE user_id = u.id AND DATE(c_ts) ${dateCondition} ORDER BY id DESC LIMIT 1) as break_start,
                        (SELECT break_end FROM ps_m_user_att_logs WHERE user_id = u.id AND DATE(c_ts) ${dateCondition} ORDER BY id DESC LIMIT 1) as break_end,
                        
                        -- Calculate total time based on pairs of in and out events
                        SEC_TO_TIME(
                            (SELECT SUM(
                                TIME_TO_SEC(TIMEDIFF(out_logs.out_time, in_logs.in_time))
                            )
                            FROM ps_m_user_att_logs out_logs
                            JOIN ps_m_user_att_logs in_logs 
                            ON in_logs.user_id = out_logs.user_id
                            AND in_logs.id < out_logs.id
                            AND in_logs.type IN ('in', 'break_in')
                            AND out_logs.type = 'out'
                            AND NOT EXISTS (
                                SELECT 1 FROM ps_m_user_att_logs mid
                                WHERE mid.user_id = in_logs.user_id
                                AND mid.id > in_logs.id
                                AND mid.id < out_logs.id
                                AND mid.type IN ('in', 'out')
                            )
                            WHERE out_logs.user_id = u.id
                            AND DATE(out_logs.c_ts) ${dateCondition}
                            )
                        ) as total_time,
                        
                        -- Break hours (sum of break periods)
                        SEC_TO_TIME(
                            IFNULL(
                                (SELECT SUM(
                                    TIME_TO_SEC(TIMEDIFF(
                                        COALESCE(break_logs.break_end, break_out.out_time),
                                        break_logs.break_start
                                    ))
                                )
                                FROM ps_m_user_att_logs break_logs
                                LEFT JOIN ps_m_user_att_logs break_out
                                ON break_logs.user_id = break_out.user_id
                                AND break_out.type = 'out'
                                AND break_out.id > break_logs.id
                                AND NOT EXISTS (
                                    SELECT 1 FROM ps_m_user_att_logs other
                                    WHERE other.user_id = break_logs.user_id
                                    AND other.id > break_logs.id
                                    AND other.id < break_out.id
                                    AND other.type = 'out'
                                )
                                WHERE break_logs.user_id = u.id
                                AND break_logs.type = 'break_in'
                                AND break_logs.break_mode = 1 
                                AND DATE(break_logs.c_ts) ${dateCondition}
                                ),
                                0
                            )
                        ) as total_break_time,
                        
                        -- Working hours (total time - break time)
                         SEC_TO_TIME(
                        (SELECT SUM(
                            CASE
                                -- Handle regular in/out pairs
                                WHEN in_logs.type IN ('in', 'break_in') THEN TIME_TO_SEC(TIMEDIFF(out_logs.out_time, in_logs.in_time))
                                -- Handle direct clock in/out records (single record case)
                                WHEN in_logs.type = 'out' AND in_logs.in_mode = 0 AND in_logs.out_mode = 1 AND in_logs.in_status = '1' 
                                THEN TIME_TO_SEC(TIMEDIFF(in_logs.out_time, in_logs.in_time))
                            END
                        )
                        FROM ps_m_user_att_logs in_logs
                        LEFT JOIN ps_m_user_att_logs out_logs 
                        ON in_logs.user_id = out_logs.user_id
                        AND in_logs.id < out_logs.id
                        AND in_logs.type IN ('in', 'break_in')
                        AND out_logs.type = 'out'
                        AND NOT EXISTS (
                            SELECT 1 FROM ps_m_user_att_logs mid
                            WHERE mid.user_id = in_logs.user_id
                            AND mid.id > in_logs.id
                            AND mid.id < out_logs.id
                            AND mid.type IN ('in', 'out')
                        )
                        WHERE (
                            -- Regular in/out pairs
                            (in_logs.type IN ('in', 'break_in') AND out_logs.user_id IS NOT NULL)
                            -- Direct clock in/out records
                            OR (in_logs.type = 'out' AND in_logs.in_mode = 0 AND in_logs.out_mode = 1 AND in_logs.in_status = '1')
                        )
                        AND in_logs.user_id = u.id
                        AND DATE(in_logs.c_ts) ${dateCondition}
                        ) -
                        IFNULL(
                            (SELECT SUM(
                                TIME_TO_SEC(TIMEDIFF(
                                    COALESCE(break_logs.break_end, break_out.out_time),
                                    break_logs.break_start
                                ))
                            )
                            FROM ps_m_user_att_logs break_logs
                            LEFT JOIN ps_m_user_att_logs break_out
                            ON break_logs.user_id = break_out.user_id
                            AND break_out.type = 'out'
                            AND break_out.id > break_logs.id  
                            AND NOT EXISTS (
                                SELECT 1 FROM ps_m_user_att_logs other
                                WHERE other.user_id = break_logs.user_id
                                AND other.id > break_logs.id
                                AND other.id < break_out.id
                                AND other.type = 'out'
                            )
                            WHERE break_logs.user_id = u.id
                            AND break_logs.type = 'break_in'
                            AND break_logs.break_mode = 1
                            AND DATE(break_logs.c_ts) ${dateCondition}
                            ),
                            0
                        )
                    ) as actual_working_time,
                        COUNT(DISTINCT CASE WHEN l.break_mode = 1 THEN l.id END) as break_count,
                        COUNT(DISTINCT CASE WHEN l.out_mode = 1 THEN l.id END) as out_count,
                        MAX(l.c_ts) as latest_update
                    FROM ps_m_users u
                    LEFT JOIN ps_m_user_att_logs l ON u.id = l.user_id AND DATE(l.c_ts) ${dateCondition}
                    WHERE u.id = ? 
                    GROUP BY u.id`;

      let logs_sql = `WITH ClockLog AS (
                      SELECT 
                          t1.id AS log_id, 
                          t1.in_time AS clock_in,
                          CASE
                              -- For direct clock in/out records
                              WHEN t1.type = 'out' AND t1.in_mode = 0 AND t1.out_mode = 1 AND t1.in_status = '1' THEN t1.out_time
                              -- For regular clock in records
                              ELSE (
                                  SELECT MIN(t2.out_time) 
                                  FROM ps_m_user_att_logs t2 
                                  WHERE t2.user_id = t1.user_id 
                                  AND t2.type = 'out' 
                                  AND t2.in_time > t1.in_time
                              )
                          END AS clock_out,
                          CASE
                              -- For direct clock in/out records
                              WHEN t1.type = 'out' AND t1.in_mode = 0 AND t1.out_mode = 1 AND t1.in_status = '1' THEN null
                              -- For regular clock in records
                              ELSE (
                                  SELECT SEC_TO_TIME(SUM(TIME_TO_SEC(TIMEDIFF(t3.break_end, t3.break_start)))) 
                                  FROM ps_m_user_att_logs t3 
                                  WHERE t3.user_id = t1.user_id 
                                  AND t3.type = 'break_in'
                                  AND t3.in_time >= t1.in_time 
                                  AND (
                                      t3.in_time <= (
                                          SELECT MIN(t2.out_time) 
                                          FROM ps_m_user_att_logs t2 
                                          WHERE t2.user_id = t1.user_id 
                                          AND t2.type = 'out' 
                                          AND t2.in_time > t1.in_time
                                      ) 
                                      OR (
                                          SELECT MIN(t2.out_time) 
                                          FROM ps_m_user_att_logs t2 
                                          WHERE t2.user_id = t1.user_id 
                                          AND t2.type = 'out' 
                                          AND t2.in_time > t1.in_time
                                      ) IS NULL
                                  )
                              )
                          END AS break_hrs
                      FROM ps_m_user_att_logs t1 
                      WHERE t1.in_status = '1'
                      AND (
                          t1.type IN ('in', 'break_in') 
                          OR (t1.type = 'out' AND t1.in_mode = 0 AND t1.out_mode = 1)
                      )
                      AND t1.user_id = ?
                      AND DATE(t1.c_ts) ${dateCondition}
                  ) 
                  SELECT 
                      log_id as id, 
                      clock_in as in_time, 
                      COALESCE(clock_out, null) AS out_time, 
                      SEC_TO_TIME(TIME_TO_SEC(TIMEDIFF(COALESCE(clock_out, null), clock_in))) AS total_session_hours,
                      break_hrs as break_hours,
                      SEC_TO_TIME(
                          TIME_TO_SEC(TIMEDIFF(COALESCE(clock_out, null), clock_in)) - 
                          TIME_TO_SEC(COALESCE(break_hrs, '00:00:00'))
                      ) AS working_hours 
                  FROM ClockLog`;
      if (id == undefined) {
        if (user_from == "outlet") {
          // Get basic user data
          users = await ps_m_users.find({
            where: { is_active, business_id, outlet_id, user_from },
          });
          // For each user, get their attendance details
          const usersWithStats = await Promise.all(
            users.map(async (user) => {
              // Build date conditions
              const [userStats] = await entityManager.query(user_sql, [
                user.id,
                user.id,
              ]);

              let detailedLogs = await entityManager.query(logs_sql, [user.id]);
              return {
                ...user,
                first_checkin: userStats?.first_checkin || null,
                last_checkin: userStats?.last_checkin || null,
                last_checkout: userStats?.last_checkout || null,
                total_working_hours: userStats?.total_time || "00:00:00",
                total_break_hours: userStats?.total_break_time || "00:00:00",
                actual_working_hours:
                  userStats?.actual_working_time || "00:00:00",
                break_count: userStats?.break_count || 0,
                out_count: userStats?.out_count || 0,
                logs: detailedLogs,
                latest_update: userStats?.latest_update || null,
              };
            })
          );
          const sortedUsers = usersWithStats.sort((a: any, b: any) => {
            const dateA: any = new Date(a.latest_update);
            const dateB: any = new Date(b.latest_update);
            return dateB - dateA; // Descending order (newest first)
          });

          return sortedUsers;
        } else {
          let user_from = "super_admin";
          return ps_m_users.find({
            where: { is_active, user_from },
          });
        }
      } else {
        let userAttLog = await entityManager.query(user_sql, [id, id]);
        let detailedLogs = await entityManager.query(logs_sql, [id]);
        if (userAttLog.length > 0) {
          userAttLog[0]["first_checkin"] = userAttLog[0].first_checkin || null;
          userAttLog[0]["last_checkin"] = userAttLog[0].last_checkin || null;
          userAttLog[0]["last_checkout"] = userAttLog[0].last_checkout || null;
          userAttLog[0]["break_start"] = userAttLog[0].break_start || null;
          userAttLog[0]["break_end"] = userAttLog[0].break_end || null;
          userAttLog[0]["total_working_hours"] =
            userAttLog[0].total_time || null;
          userAttLog[0]["total_break_hours"] =
            userAttLog[0].total_break_time || "00:00:00";
          userAttLog[0]["actual_working_hours"] =
            userAttLog[0].actual_working_time || null;
          userAttLog[0]["break_count"] = userAttLog[0].break_count || null;
          userAttLog[0]["out_count"] = userAttLog[0].out_count || null;
          userAttLog[0]["logs"] = detailedLogs;
          return userAttLog;
        } else {
          return userAttLog;
        }
      }
    } catch (error) {
      console.error("Error in GET_ALLUSERS resolver:", error);
      throw new Error("Failed to fetch users data");
    }
  },
};
// Check user existence
export const IS_USER_EXIST = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    email: { type: GraphQLString },
    type: { type: GraphQLString },
    password: { type: GraphQLString },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, email, type, business_id, outlet_id, password } = args;
    try {
      let record: any =
        type === "customer"
          ? await findCustomer(email, business_id, outlet_id)
          : type === "user" || type === undefined
          ? await findUser(id, password, email, outlet_id)
          : null;

      const isPassword =
        (type === "user" || type === undefined) && password !== undefined;

      return createResponse(
        isPassword ? (record ? false : true) : !record, // Password check
        type,
        isPassword
      );
    } catch (error) {
      console.error("Error checking user existence:", error);
      return [
        {
          successful: 0,
          message: "An error occurred while checking existence",
        },
      ];
    }
  },
};

const createResponse = (
  successful: boolean,
  type: string,
  isPassword: boolean
) => {
  const fieldType = type === "user" ? (isPassword ? "password" : "email") : "";
  const existsMessage = successful ? "does not exist" : "already exists";

  return [
    {
      successful: successful ? 1 : 0,
      message: `Entered ${fieldType} ${existsMessage}`.trim(),
    },
  ];
};

const findCustomer = async (
  email: string,
  business_id: string,
  outlet_id: string
) => {
  return await ps_m_customers.findOne({
    where: { email, business_id, outlet_id, is_active: "1" },
  });
};

// Helper function to check user existence
const findUser = async (
  id: string,
  password?: string,
  email?: string,
  outlet_id?: any
) => {
  const entityManager = getManager();
  var enterPwd = password
    ? CryptoJS.AES.decrypt(password, "EWEPOS@2021")
    : null;
  var originalText = enterPwd ? enterPwd.toString(CryptoJS.enc.Utf8) : null;

  // Handle checking based on parameters
  if (id == undefined) {
    // If no id provided, check for email or password
    let sql =
      password === undefined
        ? `SELECT * FROM ps_m_users WHERE email=? and is_active='1'`
        : `SELECT * FROM ps_m_users WHERE outlet_id=? AND user_from = 'outlet' AND passcode=AES_ENCRYPT('${originalText}', 'EWEPOS@2021')`;

    let params = password == undefined ? [email, outlet_id] : [outlet_id];
    let users = await entityManager.query(sql, params);
    return users && users.length > 0 ? true : false;
  } else {
    // If id provided, exclude the given id from the check
    let sql =
      password === undefined
        ? `SELECT * FROM ps_m_users WHERE email=? AND id <> ? and is_active='1' `
        : `SELECT * FROM ps_m_users WHERE outlet_id=? AND user_from = 'outlet' AND id <> ? AND passcode=AES_ENCRYPT('${originalText}', 'EWEPOS@2021')`;

    let params =
      password === undefined ? [email, id, outlet_id] : [outlet_id, id];
    let users = await entityManager.query(sql, params);

    return users && users.length > 0 ? true : false;
  }
};
