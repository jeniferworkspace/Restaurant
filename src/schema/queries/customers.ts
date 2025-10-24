/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID, GraphQLString } from "graphql";
import { ps_m_customers } from "../../entities/customersEntity";
import { customersType } from "../../schema/typedefs/customers";
import { getManager, LessThan, Like } from "typeorm";

//get customer list
export const GET_ALL_EPOS_CUSTOMERS = {
  type: new GraphQLList(customersType),
  args: {
    id: { type: GraphQLID },
    search: { type: GraphQLString },
    area: { type: GraphQLString },
    is_favorite: { type: GraphQLString },
    // type: { type: GraphQLString },
    old_customer: { type: GraphQLString },
    today: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      id,
      search,
      area,
      today,
      business_id,
      outlet_id,
      is_favorite,
      old_customer,
      // type,
    } = args;

    if (id != undefined && id != "") {
      return ps_m_customers.find({ where: { id } });
    } else if (
      search != undefined &&
      search != "" &&
      area != undefined &&
      area != "" &&
      is_favorite != undefined &&
      is_favorite != ""
    ) {
      return ps_m_customers.find({
        where: [
          {
            first_name: Like("%" + search + "%"),
            is_active: "1",
            business_id: business_id,
            outlet_id: outlet_id,
            // is_supplier: "0",
          },
          {
            mobile: Like("%" + search + "%"),
            is_active: "1",
            business_id: business_id,
            outlet_id: outlet_id,
            // is_supplier: "0",
          },
          {
            area: Like("%" + area + "%"),
            is_active: "1",
            business_id: business_id,
            outlet_id: outlet_id,
            // is_supplier: "0",
          },
          {
            zipcode: Like("%" + area + "%"),
            is_active: "1",
            business_id: business_id,
            outlet_id: outlet_id,
            // is_supplier: "0",
          },
          {
            is_favorite: is_favorite,
            is_active: "1",
            business_id: business_id,
            outlet_id: outlet_id,
            // is_supplier: "0",
          },
        ],

        order: {
          id: "DESC",
        },
        take: 15,
      });
    } else if (search != undefined && search != "") {
      return ps_m_customers.find({
        where: [
          {
            first_name: Like("%" + search + "%"),
            is_active: "1",
            business_id: business_id,
            outlet_id: outlet_id,
            // is_supplier: "0",
          },
          {
            mobile: Like("%" + search + "%"),
            is_active: "1",
            business_id: business_id,
            outlet_id: outlet_id,
            // is_supplier: "0",
          },
        ],

        order: {
          id: "DESC",
        },
        take: 15,
      });
    } else if (area != undefined && area != "") {
      return ps_m_customers.find({
        where: [
          {
            zipcode: Like("%" + area + "%"),
            is_active: "1",
            business_id: business_id,
            outlet_id: outlet_id,
            // is_supplier: "0",
          },
          {
            area: Like("%" + area + "%"),
            is_active: "1",
            business_id: business_id,
            outlet_id: outlet_id,
            // is_supplier: "0",
          },
        ],

        order: {
          id: "DESC",
        },
        take: 15,
      });
    } else if (today != undefined && today != "") {
      const entityManager = getManager();
      let customerSql =
        today != "yes"
          ? "SELECT *,DATE_FORMAT(dob, '%Y-%m-%d') as dob FROM ps_m_customers where is_active=? and business_id=? and outlet_id=? and DATE(c_ts) <> = CURDATE()"
          : "SELECT *,DATE_FORMAT(dob, '%Y-%m-%d') as dob FROM ps_m_customers where is_active=? and business_id=? and outlet_id=? and DATE(c_ts) = CURDATE()";
      return await entityManager.query(customerSql, [
        "1",
        business_id,
        outlet_id,
      ]);
    } else if (is_favorite != undefined && is_favorite != "0") {
      return ps_m_customers.find({
        where: {
          is_active: "1",
          business_id: business_id,
          outlet_id: outlet_id,
          is_favorite: is_favorite,
          // is_supplier: "0",
        },
        order: {
          id: "DESC",
        },
        take: 15,
      });
    } else if (old_customer == "yes" && old_customer != undefined) {
      const currentDate = new Date(); // Get the current date
      // Adjust the time to the start of the current day (midnight)
      currentDate.setHours(0, 0, 0, 0);
      return ps_m_customers.find({
        where: {
          is_active: "1",
          business_id: business_id,
          outlet_id: outlet_id,
          c_ts: LessThan(currentDate),
          // is_supplier: "0",
        },
        order: {
          id: "DESC",
        },
      });
    } else {
      return ps_m_customers.find({
        where: {
          is_active: "1",
          business_id: business_id,
          outlet_id: outlet_id,
          // is_supplier: type == "supplier" ? "1" : "0",
        },
        order: {
          id: "DESC",
        },
      });
    }
  },
};
