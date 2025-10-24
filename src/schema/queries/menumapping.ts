/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList } from "graphql";
import { ps_m_role_menumapping } from "../../entities/menumappingEntity";
import { menumappingType } from "../../schema/typedefs/menumapping";

//menu mapping
export const GET_ALLMENUMAPPING = {
  type: new GraphQLList(menumappingType),
  resolve() {
    return ps_m_role_menumapping.find({ where: { is_active: "1" } });
  },
};
