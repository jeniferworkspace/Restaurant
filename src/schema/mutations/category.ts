/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_category } from "../../entities/categoryEntity";
import { ps_m_product_hdr } from "../../entities/productEntity";
import { MessageType } from "../typedefs/messages";
import fs from "fs";
import { FILE_PATH_DIR } from "../../config/config";
import { getManager } from "typeorm";
import path from "path";

// Insert
export const CREATE_CATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    cat_name: { type: GraphQLString },
    cat_image: { type: GraphQLString },
    tag: { type: GraphQLString },
    is_pos_on: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    repository_id: { type: GraphQLID },
    parent_id: { type: GraphQLID },
    order_align: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    color_code: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    try {
      var obj: any;
      var data;
      const { outlet_id, business_id, color_code, order_align } = args;
      let is_active = "1";
      const ids = await ps_m_category.find({
        where: { is_active, outlet_id, business_id, color_code },
      });
      if (ids.length > 0) {
        data = {
          successful: 0,
          message: context.contextReq.__("color_code already exits"),
        };
        return data;
      } else {
        if (args.cat_image == "" || args.cat_image == null) {
          obj = {
            cat_name: args.cat_name,
            tag: args.tag,
            cat_image: args.cat_image,
            is_pos_on: args.is_pos_on,
            available_data: args.available_data,
            repository_id: args.repository_id,
            parent_id: args.parent_id,
            outlet_id: args.outlet_id,
            business_id: args.business_id,
            color_code: args.color_code,
            order_align: args.order_align,
          };
        } else {
          var desired = args.cat_name.replace(/[^\w\s]/gi, "_");
          desired = desired.replace(/ /g, "");

          let base64Image = args.cat_image.split(";base64,").pop();

          const buffer = Buffer.from(base64Image, "base64");
          let dir = path.join(
            __dirname,
            "../",
            FILE_PATH_DIR.categoryDirectory
          );
          console.log(dir);

          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
            fs.writeFileSync(dir + "/" + desired + ".png", buffer);
          } else {
            fs.writeFileSync(dir + "/" + desired + ".png", buffer);
          }
          obj = {
            cat_name: args.cat_name,
            tag: args.tag,
            cat_image: desired + ".png",
            is_pos_on: args.is_pos_on,
            available_data: args.available_data,
            repository_id: args.repository_id,
            parent_id: args.parent_id,
            outlet_id: args.outlet_id,
            business_id: args.business_id,
            color_code: args.color_code,
            order_align: args.order_align,
          };
        }
        const category = await ps_m_category.save(obj);
        data = {
          successful: 1,
          insertId: category.id,
          message: context.contextReq.__("Inserted Successfully"),
        };
        return data;
      }
    } catch (error) {
      console.log(error);
      throw new Error();
    }
  },
};
// Update
export const UPDATE_CATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    cat_name: { type: GraphQLString },
    cat_image: { type: GraphQLString },
    tag: { type: GraphQLString },
    is_pos_on: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    repository_id: { type: GraphQLID },
    parent_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    color_code: { type: GraphQLString },
    order_align: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    try {
      let sql =
        "select id from ps_m_category  where outlet_id = ? and business_id = ? and color_code = ? and id <> ?";
      let ids = await entityManager.query(sql, [
        args.outlet_id,
        args.business_id,
        args.color_code,
        args.id,
      ]);
      // check condition to update unique color_code for each bussiness,outlet
      if (ids.length > 0) {
        var data = {
          successful: 0,
          message: context.contextReq.__("color_code already exits"),
        };
        return data;
      } else {
        var {
          cat_name,
          tag,
          cat_image,
          is_pos_on,
          outlet_id,
          business_id,
          repository_id,
          parent_id,
          color_code,
          order_align,
        } = args;
        if (cat_image != null) {
          if (~cat_image.indexOf("base64")) {
            var desired = args.cat_name.replace(/[^\w\s]/gi, "_");
            desired = desired.replace(/ /g, "");

            let base64Image = args.cat_image.split(";base64,").pop();

            const buffer = Buffer.from(base64Image, "base64");
            let dir = path.join(
              __dirname,
              "../",
              FILE_PATH_DIR.categoryDirectory
            );
            console.log(dir);

            if (!fs.existsSync(dir)) {
              fs.mkdirSync(dir);
              fs.writeFileSync(dir + "/" + desired + ".png", buffer);
            } else {
              fs.writeFileSync(dir + "/" + desired + ".png", buffer);
            }
            cat_image = desired + ".png";
          }
        }

        const { id } = args;

        const fineone = await ps_m_category.findOne({ where: { id } });
        if (!fineone) {
          let data = {
            successful: 0,
            message: context.contextReq.__("Not Found"),
          };
          return data;
        } else {
          await ps_m_category.update(
            { id },
            {
              cat_name,
              tag,
              cat_image,
              is_pos_on,
              outlet_id,
              business_id,
              repository_id,
              parent_id,
              color_code,
              order_align,
            }
          );
          var data = {
            successful: 1,
            message: context.contextReq.__("Updated Successfully"),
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
// Delete
export const DELETE_CATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    let cat_id = id;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_category.update({ id }, { is_active });
    await ps_m_product_hdr.update({ cat_id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
