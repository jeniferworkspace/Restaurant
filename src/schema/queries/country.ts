/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_country } from "../../entities/countryEntity";
import { countryType } from "../../schema/typedefs/country";

//list country
export const GET_ALLCOUNTRY = {
  type: new GraphQLList(countryType),
  args: {
    id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id } = args;
    if (id == undefined) {
      return ps_m_country.find({ where: { is_active: "1" } });
    } else {
      return ps_m_country.find({ where: { id } });
    }
  },
};
