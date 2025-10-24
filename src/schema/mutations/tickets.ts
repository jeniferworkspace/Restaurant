/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_tickets } from "../../entities/ticketsEntity";
import { MessageType } from "../typedefs/messages";
import { getManager } from "typeorm";

// Insert
export const CREATE_TICKETS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    title: { type: GraphQLString },
    description: { type: GraphQLString },
    comments: { type: GraphQLString },
    screen_name: { type: GraphQLString },
    assigned_to: { type: GraphQLID },
    created_by: { type: GraphQLID },
    status: { type: GraphQLString },
    priority: { type: GraphQLString },
    serverity: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    file_name: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { outlet_id, business_id, created_by, comments } = args;
    const tickets = await ps_m_tickets.save(args);
    var track_obj = {
      ticket_id: tickets.id,
      comments: comments,
      updated_by: created_by,
      status: "Open",
      outlet_id: outlet_id,
      business_id: business_id,
    };
    const entityManager = getManager();
    let sql = "insert into ps_m_tickets_track set?";
    let res = await entityManager.query(sql, [track_obj]);
    var data = {
      successful: 1,
      insertId: tickets.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_TICKETS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    title: { type: GraphQLString },
    description: { type: GraphQLString },
    comments: { type: GraphQLString },
    screen_name: { type: GraphQLString },
    assigned_to: { type: GraphQLID },
    created_by: { type: GraphQLID },
    status: { type: GraphQLString },
    priority: { type: GraphQLString },
    serverity: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    file_name: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      title,
      description,
      comments,
      screen_name,
      assigned_to,
      created_by,
      status,
      priority,
      serverity,
      profile_img,
      outlet_id,
      business_id,
    } = args;
    const { id } = args;

    const fineone = await ps_m_tickets.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_tickets.update(
        { id },
        {
          title,
          description,
          screen_name,
          assigned_to,
          created_by,
          status,
          priority,
          serverity,
          profile_img,
          outlet_id,
          business_id,
        }
      );
      var track_obj = {
        ticket_id: id,
        comments: comments,
        updated_by: context.contextReq.locals.jwtPayload.userId,
        status: status,
        outlet_id: outlet_id,
        business_id: business_id,
      };
      const entityManager = getManager();
      let sql = "insert into ps_m_tickets_track set?";
      let res = await entityManager.query(sql, [track_obj]);
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_TICKETS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_tickets.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
