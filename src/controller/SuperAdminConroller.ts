/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */

import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { EW_GenGraphQL } from "../modules/EWCodeGenerator";
/**
 * Generate entity classes for tables and fields
 * @Params token,table,fields
 * @returns Output: Prints the error messages if the required parameters not available.
 * Prints success message
 * @Developer Anand.
 */
class SuperAdminController {
  //Generate Schema
  static generateSchema = async (req: Request, res: Response) => {
    let { table, fields } = req.body;
    let { update } = req.query;

    if (table) {
      if (fields) {
        //call the function here.
        //getting EW_QLTypeDef Object.
        let ewgenObj = new EW_GenGraphQL();

        //Generate Entity
        ewgenObj.generateEntity(table, fields, update);

        // Mutation generation added by anand on 25/08/2021
        ewgenObj.generateGraphqlMutation(table, fields, update);

        // Index file update added by anand on 25/08/2021
        ewgenObj.updateIndex(table, update);

        //generateQuery.
        ewgenObj.generateGraphqlQuery(table, fields, update);

        if (ewgenObj.generateTypeDef(table, fields, update)) {
          let successMsg = req.__("Success");
          res.status(httpcodes["Ok"]).json({ successMsg });
        } else {
          let errmsg = req.__("Invalid Parameter");
          res.status(httpcodes["Ok"]).json({
            errmsg,
            message: "Typedef not generated",
          });
        }
        // let ewgenObj = new EW_GenGraphQL();
        //Generate react pages
        // ewgenObj.generatePages(table, fields, update);

        //Generate react pages
        //ewgenObj.generateComponent(table, fields, update);
        //Generate react pages
        //ewgenObj.generateQuery(table, fields, update);
      } else {
        console.log(
          "incomplete json. Fields not available. Please check your input. "
        );
        let errmsg = req.__("Invalid Parameter");
        res.status(httpcodes["Bad Request"]).json({
          errmsg,
          message:
            "incomplete json. table/Fields not available. Please check your input",
        });
      }
    } else {
      console.log(
        "incomplete json. Fields not available. Please check your input. "
      );
      let errmsg = req.__("Invalid Parameter");
      res.status(httpcodes["Bad Request"]).json({
        errmsg,
        message:
          "incomplete json. table/Fields not available. Please check your input",
      });
    }
  };
}
export default SuperAdminController;
