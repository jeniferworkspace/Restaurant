/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_employee } from "../../entities/employeeEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_EMPLOYEE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    email: { type: GraphQLString },
    emp_id: { type: GraphQLString },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    mobile: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    id_proof: { type: GraphQLString },
    dob: { type: GraphQLString },
    joining_date: { type: GraphQLString },
    leaving_date: { type: GraphQLString },
    address: { type: GraphQLString },
    emp_t_id: { type: GraphQLID },
    payment_by: { type: GraphQLString },
    role_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const employee = await ps_m_employee.save(args);
    var data = {
      successful: 1,
      insertId: employee.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_EMPLOYEE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    email: { type: GraphQLString },
    emp_id: { type: GraphQLString },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    mobile: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    id_proof: { type: GraphQLString },
    dob: { type: GraphQLString },
    joining_date: { type: GraphQLString },
    leaving_date: { type: GraphQLString },
    address: { type: GraphQLString },
    emp_t_id: { type: GraphQLID },
    payment_by: { type: GraphQLString },
    role_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      email,
      emp_id,
      first_name,
      last_name,
      mobile,
      profile_img,
      id_proof,
      dob,
      joining_date,
      leaving_date,
      address,
      emp_t_id,
      payment_by,
      role_id,
      outlet_id,
      business_id,
    } = args;
    const { id } = args;

    const fineone = await ps_m_employee.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_employee.update(
        { id },
        {
          email,
          emp_id,
          first_name,
          last_name,
          mobile,
          profile_img,
          id_proof,
          dob,
          joining_date,
          leaving_date,
          address,
          emp_t_id,
          payment_by,
          role_id,
          outlet_id,
          business_id,
        }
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
export const DELETE_EMPLOYEE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id } = args;
    let is_active = "0";
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_employee.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
