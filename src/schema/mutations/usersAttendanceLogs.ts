/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
import { MessageType } from "../typedefs/messages";
import { getManager } from "typeorm";

export const CREATE_USERS_ATT_LOG = {
  type: MessageType,
  args: {
    // id: { type: GraphQLID },
    user_id: { type: GraphQLID },
    type: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    let { user_id, type } = args;
    try {
      const entityManager = getManager();
      var data;

      // Check if user exists
      const user = await entityManager.query(
        "SELECT * FROM ps_m_users WHERE id = ? AND is_active = '1'",
        [user_id]
      );

      if (!user || user.length === 0) {
        return {
          successful: 0,
          message: context.contextReq.__("User not found"),
        };
      }
      if (
        type == "in" ||
        type == "out" ||
        type == "break_in" ||
        type == "break_out"
      ) {
        // Get latest attendance record
        const lastRecord = await entityManager.query(
          `SELECT * FROM ps_m_user_att_logs 
         WHERE user_id = ? AND Date(c_ts) = curdate()
         ORDER BY id DESC LIMIT 1`,
          [user_id]
        );
        console.log(lastRecord.length, "llastRecordlastRecord");
        switch (type) {
          case "in":
            // Validate: Cannot check in if already checked in
            if (
              lastRecord.length > 0 &&
              lastRecord[0].in_mode == 1 &&
              lastRecord[0].in_mode != lastRecord[0].out_mode
            ) {
              return {
                successful: 0,
                message: context.contextReq.__("Already checked in"),
              };
            }

            await entityManager.query(
              "INSERT INTO ps_m_user_att_logs (user_id, type, in_mode,in_status) VALUES (?, ?, ?, ?)",
              [user_id, type, 1, "1"]
            );

            await entityManager.query(
              "UPDATE ps_m_users SET user_log_in = '1', user_log_out = '0', user_break = '0' WHERE id = ?",
              [user_id]
            );
            break;

          case "break_in":
            // Validate: Must be checked in to start break
            if (lastRecord.length == 0 || lastRecord[0].in_mode != 1) {
              return {
                successful: 0,
                message: context.contextReq.__(
                  "Please check in first before starting break"
                ),
              };
            }

            // Validate: Cannot start break if already on break
            if (lastRecord[0].break_start && lastRecord[0].break_mode == 1) {
              return {
                successful: 0,
                message: context.contextReq.__("Already on break"),
              };
            }

            await entityManager.query(
              `UPDATE ps_m_user_att_logs 
             SET break_start = CURRENT_TIMESTAMP,out_time = CURRENT_TIMESTAMP, break_mode = 1, type='break_in'
             WHERE id = ?`,
              [lastRecord[0].id]
            );

            await entityManager.query(
              "UPDATE ps_m_users SET user_break = '1' WHERE id = ?",
              [user_id]
            );
            break;

          case "break_out":
            console.log(lastRecord);
            // Validate: Must be on break to end break
            if (lastRecord.length == 0 || lastRecord[0].break_mode == 0) {
              return {
                successful: 0,
                message: context.contextReq.__("No active break found"),
              };
            }

            await entityManager.query(
              `UPDATE ps_m_user_att_logs
             SET break_end = CURRENT_TIMESTAMP
             WHERE id = ?`,
              [lastRecord[0].id]
            );
            await entityManager.query(
              "INSERT INTO ps_m_user_att_logs (user_id, type, in_mode) VALUES (?, ?, ?)",
              [user_id, "in", 1]
            );

            await entityManager.query(
              "UPDATE ps_m_users SET user_break = '0' WHERE id = ?",
              [user_id]
            );
            break;

          case "out":
            // Validate: Must be checked in to check out
            if (lastRecord.length == 0 || lastRecord[0].in_mode == 0) {
              return {
                successful: 0,
                message: context.contextReq.__("Please check in first"),
              };
            }
            await entityManager.query(
              `UPDATE ps_m_user_att_logs 
             SET out_time = CURRENT_TIMESTAMP, out_mode = 1, type='out', in_mode=0, break_mode =0
             WHERE id = ?`,
              [lastRecord[0].id]
            );

            await entityManager.query(
              "UPDATE ps_m_users SET user_log_in = '0', user_log_out = '1', user_break = '0' WHERE id = ?",
              [user_id]
            );
            break;
        }

        return {
          successful: 1,
          message: `${type.replace("_", " ")} recorded successfully`,
        };
      } else {
        return {
          successful: 0,
          message: context.contextReq.__(
            "Check the type key... must be (in | out | break_in | break_out)"
          ),
        };
      }
    } catch (error) {
      console.log(error);
      return {
        successful: 0,
        message: context.contextReq.__("Something went wrong"),
      };
    }
  },
};
