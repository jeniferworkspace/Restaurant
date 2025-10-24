import { getManager } from "typeorm";

export class CardMachine {
  //get
  get = async (req: any) => {
    const entityManager = getManager();
    let business_id = req.query.business_id;
    let outlet_id = req.query.outlet_id;
    //if id undefined get all card list else get card detail by id
    if (req.params.id == undefined) {
      var sql =
        "SELECT a.id,a.ip_name,a.port,a.pair_id,a.outlet_id,a.business_id,a.machine_id,b.name FROM ps_m_card_machine a left join ps_m_card_machine_name b on a.machine_id=b.id where a.is_active=? and a.business_id=? and a.outlet_id=? order by a.id desc";
      var res = await entityManager.query(sql, ["1", business_id, outlet_id]);
      return res;
    } else {
      var sql =
        "SELECT a.id,a.ip_name,a.port,a.pair_id,a.outlet_id,a.business_id,a.machine_id,b.name FROM ps_m_card_machine a left join ps_m_card_machine_name b on a.machine_id=b.id where a.id=? order by a.id desc";
      var res = await entityManager.query(sql, [req.params.id]);
      return res;
    }
  };
  //get machine names
  getMachines = async (req: any) => {
    const entityManager = getManager();
    let business_id = req.query.business_id;
    let outlet_id = req.query.outlet_id;
    var sql = "SELECT * FROM ps_m_card_machine_name where is_active=?";
    var res = await entityManager.query(sql, ["1", business_id, outlet_id]);
    return res;
  };
  // insert
  insert = async (params: any) => {
    const entityManager = getManager();
    var card_details = {
      machine_id: params.machine_id,
      ip_name: params.ip_name,
      port: params.port,
      pair_id: params.pair_id,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let sql = "insert into ps_m_card_machine set?";
    return entityManager.query(sql, [card_details]);
  };
  //update
  update = async (params: any) => {
    const entityManager = getManager();
    var card_details = {
      machine_id: params.machine_id,
      ip_name: params.ip_name,
      port: params.port,
      pair_id: params.pair_id,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let sql = "update ps_m_card_machine set ? where id = ?";
    return await entityManager.query(sql, [card_details, params.id]);
  };
  //update pair id
  update_pairId = async (params: any) => {
    const entityManager = getManager();
    var card_details = {
      pair_id: params.pair_id,
      ip_name: params.ip_name,
    };
    let sql = "update ps_m_card_machine set ? where id = ?";
    return await entityManager.query(sql, [card_details, params.id]);
  };
  //delete
  delete = async (params: any) => {
    const entityManager = getManager();
    var sql = "UPDATE ps_m_card_machine SET is_active =? WHERE id = ?";
    return await entityManager.query(sql, ["0", params.id]);
  };
}
