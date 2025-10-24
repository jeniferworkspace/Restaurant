/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { tableconfigareaType } from "../typedefs/tableConfigArea";
import { getManager } from "typeorm";

// list areas
export const GET_ALLAREAS = {
  type: new GraphQLList(tableconfigareaType),
  args: {
    id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, business_id, outlet_id } = args;
    const entityManager = getManager();

    if (id == undefined) {
      let sql = `SELECT 
                  a.id,
                  a.area_name,
                  a.floor,
                  a.outlet_id,
                  a.business_id,
                  a.is_active,
                  a.c_ts,
                  a.u_ts,
                  COUNT(DISTINCT t.id) AS table_count
              FROM 
                  ps_m_table_config_area a 
              LEFT JOIN 
                  ps_m_table_configuration t ON a.id = t.area AND t.is_active = '1'
              WHERE 
                  a.is_active = ?
                  AND a.business_id = ?
                  AND a.outlet_id = ?
              GROUP BY 
                  a.id, 
                  a.area_name, 
                  a.floor, 
                  a.outlet_id, 
                  a.business_id,
                  a.is_active,
                  a.c_ts,
                  a.u_ts`;
      return await entityManager.query(sql, ["1", business_id, outlet_id]);
    } else {
      let sql = `SELECT 
                  a.id,
                  a.area_name,
                  a.floor,
                  a.outlet_id,
                  a.business_id,
                  a.is_active,
                  a.c_ts,
                  a.u_ts,
                  COUNT(DISTINCT t.id) AS table_count
              FROM 
                  ps_m_table_config_area a 
              LEFT JOIN 
                  ps_m_table_configuration t ON a.id = t.area AND t.is_active = '1'
              WHERE 
                  a.id = ?
              GROUP BY 
                  a.id, 
                  a.area_name, 
                  a.floor, 
                  a.outlet_id, 
                  a.business_id,
                  a.is_active,
                  a.c_ts,
                  a.u_ts`;
      return await entityManager.query(sql, [id]);
    }
  },
};
