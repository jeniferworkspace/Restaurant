/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_meal_combo } from "../../entities/mealcomboEntity";
import { ps_m_meal_combo_prod_mapping } from "../../entities/mealcomboproductmapEntity";
import { MessageType } from "../typedefs/messages";
import { getManager } from "typeorm";
// Insert
export const CREATE_MEAL_COMBO = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    combo_name: { type: GraphQLString },
    combo_img: { type: GraphQLString },
    products: { type: GraphQLString },
    price: { type: GraphQLFloat },
    saving_price: { type: GraphQLFloat },
    total_amt: { type: GraphQLFloat },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any, args1: any) {
    try {
      const entityManager = getManager();
      const products = args.products.split(",");
      var productid = products.map(Number);
      var combo_name = args.combo_name;
      var data;
      let sql =
        "select id from ps_m_meal_combo  where combo_name = ? and business_id = ? and outlet_id = ? and is_active = ? ";
      let list_product = await entityManager.query(sql, [
        combo_name,
        args.business_id,
        args.outlet_id,
        "1",
      ]);
      var meal_combo_prod_map_args: any;
      if (list_product.length > 0) {
        data = {
          successful: 0,
          message: context.contextReq.__("already exists...."),
        };
      } else {
        sql =
          "select sum(price) as totalamt from ps_m_product_hdr where id in (" +
          args.products +
          ")";
        var total_price = await entityManager.query(sql, args.products); //get total price of selected products
        args.saving_price = parseFloat(total_price[0].totalamt) - args.price; //calculate saving price from combo price
        args.total_amt = total_price[0].totalamt;
        //insert meal combo
        var new_mealcombo = await ps_m_meal_combo.save(args);
        meal_combo_prod_map_args = {
          combo_id: new_mealcombo.id,
          product_id: 0,
          c_ts: args.c_ts,
          u_ts: args.u_ts,
          is_active: args.is_active,
        };
        //map inserted meal combo id with selected products
        for (let i = 0; i < productid.length; i++) {
          ps_m_meal_combo_prod_mapping.save({
            ...meal_combo_prod_map_args,
            product_id: productid[i],
          });
        }
        data = {
          successful: 1,
          message: context.contextReq.__("Inserted Successfully"),
          insertId: new_mealcombo.id,
        };
      }
      return data;
    } catch (error) {
      console.log(error);
      throw new Error();
    }
  },
};
//Update
export const UPDATE_MEAL_COMBO = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    combo_name: { type: GraphQLString },
    combo_img: { type: GraphQLString },
    products: { type: GraphQLString },
    price: { type: GraphQLFloat },
    saving_price: { type: GraphQLFloat },
    total_amt: { type: GraphQLFloat },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    try {
      const entityManager = getManager();
      const { combo_name, combo_img, price } = args;
      const { id } = args;
      var { saving_price, total_amt } = args;
      var data;
      const findone = await ps_m_meal_combo.findOne({ where: { id } });
      if (!findone) {
        data = {
          successful: 0,
          message: context.contextReq.__("Not Found"),
        };
      } else {
        const products = args.products.split(",");
        var productid = products.map(Number);
        let sql =
          "delete from ps_m_meal_combo_prod_mapping  where combo_id = ?";
        await entityManager.query(sql, [id]);
        sql =
          "select sum(price) as totalamt from ps_m_product_hdr where id in (" +
          args.products +
          ")";
        let total_price = await entityManager.query(sql, [args.products]); //get total price of selected products
        saving_price = parseFloat(total_price[0].totalamt) - args.price; //calculate saving price from combo price
        total_amt = total_price[0].totalamt;
        // update meal_combo
        let dts = await ps_m_meal_combo.update(
          { id },
          {
            combo_name,
            combo_img,
            price,
            saving_price,
            total_amt,
          }
        );
        var mc_prod_map_args: any = {
          combo_id: id,
          product_id: 0,
          c_ts: args.c_ts,
          u_ts: args.u_ts,
          is_active: args.is_active,
        };
        //update meal combo mapping table
        for (let i = 0; i < productid.length; i++) {
          ps_m_meal_combo_prod_mapping.save({
            ...mc_prod_map_args,
            product_id: productid[i],
          });
        }
        data = {
          successful: 1,
          message: context.contextReq.__("Updated Successfully"),
        };
      }
      return data;
    } catch (error) {
      console.log(error);
      throw new Error();
    }
  },
};
// Delete
export const DELETE_MEAL_COMBO = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    var data;
    const { id, is_active } = args;
    //delete records in meal combo table
    await ps_m_meal_combo.update({ id }, { is_active });
    //delete records in meal combo mapping table
    let sql = "delete from ps_m_meal_combo_prod_mapping  where combo_id = ?";
    await entityManager.query(sql, [id]);
    data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
