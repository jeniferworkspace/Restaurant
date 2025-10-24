import { getManager } from "typeorm";
export class OutletTime {
  //extends EWBase {

  /**
   *
   * @param table
   * @param fields
   * @param updae
   * @returns
   */
  //insertc
  insert = async (params: any) => {
    const entityManager = getManager();
    // Build a string of values for the updateconst values = params
    if (params.length > 0) {
      const values = params
        .map(
          (item: any) =>
            `SELECT ${item.id} AS id, '${item.day_name.trim()}' AS day_name, '${
              item.is_leave
            }' AS is_leave, ${item.outlet_id} AS outlet_id, ${
              item.business_id
            } AS business_id, '${item.open_time}' AS open_time, '${
              item.close_time
            }' AS close_time`
        )
        .join(" UNION ALL ");
      const sql = `UPDATE ps_m_outlettime 
                  JOIN (
                      ${values}
                  ) AS updates
                  ON ps_m_outlettime.id = updates.id
                  SET
                      ps_m_outlettime.day_name = updates.day_name,
                      ps_m_outlettime.is_leave = updates.is_leave,
                      ps_m_outlettime.outlet_id = updates.outlet_id,
                      ps_m_outlettime.business_id = updates.business_id,
                      ps_m_outlettime.open_time = updates.open_time,
                      ps_m_outlettime.close_time = updates.close_time;
                  `;
      const res = await entityManager.query(sql);
      return res;
    } else {
      return 0;
    }
  };
  //get outlet time details
  get = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "select * from ps_m_outlettime where outlet_id=? and business_id=?";
    const res = await entityManager.query(sql, [
      params.outlet_id,
      params.business_id,
    ]);
    return res;
  };
}
