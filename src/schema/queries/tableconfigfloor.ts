/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_table_config_floor } from "../../entities/tableConfigFloorEntity";
import { tableconfigfloorType } from "../typedefs/tableconfigfloor";
import { getManager } from "typeorm";

// list floors
export const GET_ALLFLOORS = {
  type: new GraphQLList(tableconfigfloorType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, outlet_id } = args;
    const entityManager = getManager();
    if (id == undefined) {
      let sql = `SELECT 
                  f.id,
                  f.floor_name,
                  f.outlet_id,
                  f.business_id,
                  f.is_active,
                  COUNT(DISTINCT a.id) AS area_count,
                  COUNT(DISTINCT t.id) AS table_count
              FROM 
                  ps_m_table_config_floor f
              LEFT JOIN 
                  ps_m_table_config_area a ON f.id = a.floor and a.outlet_id =?
              LEFT JOIN 
                  ps_m_table_configuration t ON a.id = t.area and t.outlet_id =? and t.is_active='1'
              GROUP BY 
                  f.id, f.floor_name, f.outlet_id, f.business_id, f.is_active
              ORDER BY 
                  f.id`;
      return await entityManager.query(sql, [outlet_id, outlet_id]);
      // return ps_m_table_config_floor.find({ where: { is_active: "1" } });
    } else {
      let sql = `SELECT 
                  f.id,
                  f.floor_name,
                  f.outlet_id,
                  f.business_id,
                  f.is_active,
                  COUNT(DISTINCT a.id) AS area_count,
                  COUNT(DISTINCT t.id) AS table_count
              FROM 
                  ps_m_table_config_floor f
              LEFT JOIN 
                  ps_m_table_config_area a ON f.id = a.floor 
              LEFT JOIN 
                  ps_m_table_configuration t ON a.id = t.area 
              where f.id=?
              GROUP BY 
                  f.id, f.floor_name, f.outlet_id, f.business_id, f.is_active
              ORDER BY 
                  f.id`;
      return await entityManager.query(sql, [id]);
    }
  },
};
