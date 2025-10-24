import { Request, Response } from "express";
import { DeliverooSiteBrandService } from "../service/Deliveroo/DeliverooSiteBrandService";
import { DeliverooSite } from "../modules/DeliverooSite";

export default class DeliverooController {
  private deliverooSiteBrandService: DeliverooSiteBrandService;
  private deliveroositeModel: DeliverooSite;

  constructor() {
    this.deliverooSiteBrandService = new DeliverooSiteBrandService();
    this.deliveroositeModel = new DeliverooSite();
  }

  // Get site brand id and map with outlet
  mapOutletSiteId = async (req: Request, res: Response) => {
    try {
      const data = await this.deliverooSiteBrandService.getSiteBrandId(
        req.params.site_id
      );
      let args = {
        outlet_id: req.body.outlet_id,
        brand_id: data.brand_id[0],
        site_id: req.params.site_id,
      };
      // let result = await this.deliveroositeModel.mapOutletSiteId(args);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };
}
