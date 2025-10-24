import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { WebsiteTableReservation } from "../modules/WebsiteTableReserveModule";
/**
 * website setup theme style and bussiness location
 */
class websiteTableReserveController {
  /**
   * Insert Website Table resevation page setup
   * @Params token, banner images, title, description,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    const setupTblReserve = new WebsiteTableReservation();
    setupTblReserve
      .insert(params)
      .then((result) => {
        let success = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: success,
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        res
          .status(httpcodes["Internal Server Error"])
          .json({ error: error.code, message: "Internal server error" });
      });
  };
  /**
   * Update Website Table resevation details
   * @Params token,table reservation update input datas and bussiness location details,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: Request, res: Response) => {
    let params = req.body;
    const setupTblReserve = new WebsiteTableReservation();
    setupTblReserve
      .update(params)
      .then((result) => {
        let success = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: success,
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        res
          .status(httpcodes["Internal Server Error"])
          .json({ error: error.code, message: "Internal server error" });
      });
  };
  /**
   * get Website setup theme style and bussiness location details
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query;
    const setupTblReserve = new WebsiteTableReservation();
    setupTblReserve
      .get(params)
      .then((result) => {
        let success = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: success,
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        res
          .status(httpcodes["Internal Server Error"])
          .json({ error: error.code, message: "Internal server error" });
      });
  };
}

export default websiteTableReserveController;
