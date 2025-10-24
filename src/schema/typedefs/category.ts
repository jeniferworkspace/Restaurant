/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_repository } from "../../entities/repositoryEntity";
import { repositoryType } from "../../schema/typedefs/repository";

export const categoryType = new GraphQLObjectType({
  name: "category",
  fields: () => ({
    id: { type: GraphQLID },
    cat_name: { type: GraphQLString },
    tag: { type: GraphQLString },
    cat_image: { type: GraphQLString },
    is_pos_on: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    repository_id: { type: GraphQLID },
    order_align: { type: GraphQLID },
    repository: {
      type: repositoryType,
      async resolve(parent: any, args: any, context: any) {
        const { repository_id } = parent;
        return ps_m_repository.findOne({ where: { id: repository_id } });
      },
    },
    parent_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    color_code: { type: GraphQLString },
    available_items: { type: GraphQLID },
  }),
});
