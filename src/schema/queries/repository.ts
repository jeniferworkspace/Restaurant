/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID, GraphQLString } from "graphql";
import { ps_m_repository } from "../../entities/repositoryEntity";
import { MessageType } from "../typedefs/messages";
import { Like } from "typeorm";

//list repository
export const GET_ALLREPOSITORY = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    limit: { type: GraphQLID },
    offset: { type: GraphQLID },
    search: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, limit, offset, search } = args;
    if (id == undefined) {
      let limitNo = limit ? limit : 10;
      let offsetNo = offset ? offset : 0;
      const [list, count] = await ps_m_repository.findAndCount({
        where: [
          {
            repository_name: Like("%" + search + "%"),
            is_active: "1",
          },
          {
            tag: Like("%" + search + "%"),
            is_active: "1",
          },
        ],
        order: {
          id: "ASC",
        },
        skip: offsetNo,
        take: limitNo,
      });
      var data = {
        successful: 1,
        data: list,
        totalRecords: count,
        message: context.contextReq.__("Success"),
      };
      return [data];
    } else {
      return ps_m_repository.find({ where: { id } });
    }
  },
};
