/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID } from "graphql";
import { ps_m_groupcategory } from "../../entities/groupcategoryEntity";
import { getManager } from "typeorm";
import { MessageType } from "../typedefs/messages";

export const GET_ALLGROUPCATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    try {
      const entityManager = getManager();
      const { id, business_id, outlet_id } = args;
      let is_active = "1";
      var group_categories: any;
      if (id == undefined) {
        if (id) {
          group_categories = await ps_m_groupcategory.find({ where: { id } });
          if (group_categories.length <= 0) {
            let data = {
              successful: 0,
              message: context.contextReq.__("Not Found"),
            };
            return data;
          } else {
            let sql =
              "select pm.id,pc.cat_name,pc.cat_image from ps_m_groupcategory_mapping pm inner join ps_m_category pc " +
              " on pc.id=pm.category_id where Group_cat_id = ?  ";
            var result = await entityManager.query(sql, [id]);
            if (result.length > 0) {
              group_categories[0]["category"] = JSON.stringify(result);
            } else {
              group_categories[0]["category"] = [];
            }
            let data = {
              successful: 1,
              data: group_categories,
            };
            return data;
          }
        } else {
          group_categories = await ps_m_groupcategory.find({
            where: { is_active, business_id, outlet_id },
            order: {
              id: "DESC",
            },
          });
          if (group_categories.length > 0) {
            // get category details for mapped group cat ids
            for (let i = 0; i < group_categories.length; i++) {
              let sql =
                "select pc.id,pc.cat_name,pc.cat_image from ps_m_groupcategory_mapping pm inner join ps_m_category pc " +
                " on pc.id=pm.category_id where Group_cat_id = ?";
              var result = await entityManager.query(sql, [
                group_categories[i].id,
              ]);
              if (result.length > 0) {
                group_categories[i]["category"] = result;
              } else {
                group_categories[i]["category"] = [];
              }
            }
            let data = {
              successful: 1,
              data: group_categories,
            };
            return data;
          } else {
            let data = {
              successful: 0,
              data: group_categories,
            };
            return data;
          }
        }
      } else {
        group_categories = await ps_m_groupcategory.find({ where: { id } });
        if (group_categories.length <= 0) {
          let data = {
            successful: 0,
            message: context.contextReq.__("Not Found"),
          };
          return data;
        } else {
          // get category details for mapped group cat id
          let sql =
            "select pm.id,pc.cat_name,pc.cat_image from ps_m_groupcategory_mapping pm inner join ps_m_category pc " +
            " on pc.id=pm.category_id where Group_cat_id = ? ";
          var result = await entityManager.query(sql, [id]);
          if (result.length > 0) {
            group_categories[0]["category"] = result;
          } else {
            group_categories[0]["category"] = [];
          }
          let data = {
            successful: 1,
            data: group_categories,
          };
          return data;
        }
      }
    } catch (error) {
      console.log(error);
      throw new Error();
    }
  },
};
