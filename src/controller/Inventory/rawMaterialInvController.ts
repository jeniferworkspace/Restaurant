import { Request, Response } from "express";
import { httpcodes } from "../../config/httpcodes";
import { RawMaterial } from "../../modules/Inventory/rawMaterialInvModule";

let messageObj: any;

/**
 * RawMaterialController
 * Handles CRUD operations for raw materials inventory
 */
class RawMaterialController {
  /**
   * Get raw material details
   * @Params business_id, outlet_id, id (optional)
   * @returns Raw material data or error message
   */
  static get = async (req: Request, res: Response) => {
    try {
      const rawMaterial = new RawMaterial();
      const result = await rawMaterial.get(req);

      if (result.status === 0) {
        console.log(`Error in raw material get: ${result.err}`);
        return res.status(httpcodes["Internal Server Error"]).json({
          error: result.err,
          message: "Internal Server Error",
        });
      }

      messageObj = req.__("Success");
      return res.status(httpcodes["Ok"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
        data: result,
      });
    } catch (error) {
      console.log(`Error in raw material get: ${error}`);
      return res.status(httpcodes["Internal Server Error"]).json({
        error: typeof error === "object" && error !== null && "code" in error ? (error as any).code : "UNKNOWN_ERROR",
        message: "Internal Server Error",
      });
    }
  };

  /**
   * Insert raw material
   * @Params name, base_unit, business_id, outlet_id, loss(optional), wastage(optional)
   */
  static insert = async (req: Request, res: Response) => {
    try {
      const params = req.body;

      // Required field validation
      const missing_field = !params.name
        ? "name"
        : !params.base_unit
        ? "base_unit"
        : !params.business_id
        ? "business_id"
        : !params.outlet_id
        ? "outlet_id"
        : "";

      if (missing_field) {
        return res.status(httpcodes["Unprocessable Entity"]).json({
          message: `Required parameter validation missing '${missing_field}'`,
        });
      }

      // Ensure loss and wastage exist
      params.loss = params.loss ?? 0;
      params.wastage = params.wastage ?? 0;

      const rawMaterial = new RawMaterial();
      const result = await rawMaterial.insert(params);

      if (!result || result.status === 0) {
        console.log(`Error in raw material insert: ${result?.err}`);
        return res.status(httpcodes["Internal Server Error"]).json({
          error: result?.err || "INSERT_FAILED",
          message: "Internal Server Error",
        });
      }

      messageObj = req.__("Success");
      return res.status(httpcodes["Ok"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
        data: result,
      });
    } catch (error) {
      console.log(`Error in raw material insert: ${error}`);
      return res.status(httpcodes["Internal Server Error"]).json({
        error: typeof error === "object" && error !== null && "code" in error ? (error as any).code : "UNKNOWN_ERROR",
        message: "Internal Server Error",
      });
    }
  };

  /**
   * Update raw material
   * @Params name, base_unit, id, business_id(optional), outlet_id(optional), loss(optional), wastage(optional)
   */
  static update = async (req: Request, res: Response) => {
    try {
      const params = req.body;
      const { id } = req.params;

      // Required field validation
      const missing_field = !params.name
        ? "name"
        : !params.base_unit
        ? "base_unit"
        : !id
        ? "id"
        : "";

      if (missing_field) {
        return res.status(httpcodes["Unprocessable Entity"]).json({
          message: `Required parameter validation missing '${missing_field}'`,
        });
      }

      // Ensure loss and wastage exist
      params.loss = params.loss ?? 0;
      params.wastage = params.wastage ?? 0;

      const rawMaterial = new RawMaterial();
      const result = await rawMaterial.update(params, id);

      if (result.status === 0) {
        console.log(`Error in raw material update: ${result.err}`);
        return res.status(httpcodes["Internal Server Error"]).json({
          error: result.err,
          message: "Internal Server Error",
        });
      }

      messageObj = req.__("Success");
      return res.status(httpcodes["Ok"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
        data: result,
      });
    } catch (error) {
      console.log(`Error in raw material update: ${error}`);
      return res.status(httpcodes["Internal Server Error"]).json({
        error: typeof error === "object" && error !== null && "code" in error ? (error as any).code : "UNKNOWN_ERROR",
        message: "Internal Server Error",
      });
    }
  };

  /**
   * Delete raw material (soft delete)
   * @Params id
   */
  static delete = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(httpcodes["Unprocessable Entity"]).json({
          message: "Required parameter validation missing 'id'",
        });
      }

      const rawMaterial = new RawMaterial();
      const result = await rawMaterial.delete(id);

      if (result.status === 0) {
        console.log(`Error in raw material delete: ${result.err}`);
        return res.status(httpcodes["Internal Server Error"]).json({
          error: result.err,
          message: "Internal Server Error",
        });
      }

      messageObj = req.__("Success");
      return res.status(httpcodes["Ok"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
        data: result,
      });
    } catch (error) {
      console.log(`Error in raw material delete: ${error}`);
      return res.status(httpcodes["Internal Server Error"]).json({
        error: typeof error === "object" && error !== null && "code" in error ? (error as any).code : "UNKNOWN_ERROR",
        message: "Internal Server Error",
      });
    }
  };
}

export default RawMaterialController;