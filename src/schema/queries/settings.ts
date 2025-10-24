/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_settings } from "../../entities/settingsEntity";
import { settingsType } from "../../schema/typedefs/settings";

//settings
export const GET_ALLSETTINGS = {
  type: new GraphQLList(settingsType),
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { outlet_id, business_id } = args;
    let is_active = "1";
    return ps_m_settings.find({
      where: { is_active, outlet_id, business_id },
    });
  },
};
