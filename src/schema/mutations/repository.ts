/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_repository } from "../../entities/repositoryEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_REPOSITORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    repository_name: { type: GraphQLString },
    repo_image: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const repository = await ps_m_repository.save(args);
    var data = {
      successful: 1,
      insertId: repository.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_REPOSITORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    repository_name: { type: GraphQLString },
    repo_image: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { repository_name, repo_image, is_active } = args;
    const { id } = args;

    const fineone = await ps_m_repository.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_repository.update(
        { id },
        { repository_name, repo_image, is_active }
      );
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_REPOSITORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_repository.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
