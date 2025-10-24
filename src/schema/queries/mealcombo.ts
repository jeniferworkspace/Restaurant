/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID } from "graphql";
import { ps_m_meal_combo } from "../../entities/mealcomboEntity";
import { getManager } from "typeorm";
import { MessageType } from "../typedefs/messages";

export const GET_ALLMEALCOMBO = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { id, business_id, outlet_id } = args;
    let is_active = "1";
    var mealcombo: any;
    if (id == undefined) {
      mealcombo = await ps_m_meal_combo.find({
        where: { is_active, business_id, outlet_id },
        order: {
          id: "DESC",
        },
      });
      if (mealcombo.length > 0) {
        // get product details for mapped meal combo ids
        for (let i = 0; i < mealcombo.length; i++) {
          let id = mealcombo[i].id;
          let sql =
            "select pc.id,pc.prod_name,pc.price from ps_m_meal_combo_prod_mapping pm inner join ps_m_product_hdr pc on pc.id=pm.product_id where pm.combo_id = ?";
          var result = await entityManager.query(sql, [mealcombo[i].id]);
          if (result.length > 0) {
            mealcombo[i]["product"] = result;
          } else {
            mealcombo[i]["product"] = [];
          }
        }
        let data = {
          successful: 1,
          data: mealcombo,
        };
        return data;
      } else {
        let data = {
          successful: 0,
          data: mealcombo,
        };
        return data;
      }
    } else {
      mealcombo = await ps_m_meal_combo.find({ where: { id } });
      if (mealcombo.length <= 0) {
        let data = {
          successful: 0,
          message: context.contextReq.__("Not Found"),
        };
        return data;
      } else {
        // get product details for mapped meal combo id
        let sql =
          "select pc.id,pc.prod_name,pc.price from ps_m_meal_combo_prod_mapping pm inner join ps_m_product_hdr pc on pc.id=pm.product_id where pm.combo_id = ?";
        var result = await entityManager.query(sql, [id]);
        if (result.length > 0) {
          mealcombo[0]["product"] = result;
        } else {
          mealcombo[0]["product"] = [];
        }
        let data = {
          successful: 1,
          data: mealcombo,
        };
        return data;
      }
    }
  },
};
