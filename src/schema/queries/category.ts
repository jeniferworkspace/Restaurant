/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID, GraphQLString } from "graphql";
import { ps_m_category } from "../../entities/categoryEntity";
import { categoryType } from "../../schema/typedefs/category";

//get category list
export const GET_ALLCATEGORY = {
  type: new GraphQLList(categoryType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    filter_option: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, outlet_id, business_id, filter_option } = args;
    let is_active = "1";
    let parent_id = 0;
    if (id == undefined) {
      return ps_m_category.find({
        where: [
          filter_option == "1"
            ? { is_active, outlet_id, business_id }
            : { is_active, outlet_id, business_id, parent_id },
        ],
        order: {
          order_align: "ASC",
        },
      });
    } else {
      return ps_m_category.find({ where: { id } });
    }
  },
};
//get sub category list
export const GET_ALL_SUB_CATEGORY = {
  type: new GraphQLList(categoryType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id } = args;
    let parent_id = id;
    let is_active = "1";
    if (id == undefined) {
      return [];
    } else {
      return ps_m_category.find({ where: { parent_id, is_active } });
    }
  },
};
