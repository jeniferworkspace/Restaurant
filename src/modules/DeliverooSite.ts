import { getManager } from "typeorm";

export class DeliverooSite {
  // Update Deliveroo order status
  mapOutletSiteId = (param: any) => {
    const entityManager = getManager();
    let sql = "UPDATE ps_m_outlet SET brand_id = ?, site_id = ? WHERE id = ?";
    return entityManager.query(sql, [
      param.brand_id,
      param.site_id,
      param.outlet_id,
    ]);
  };
}
