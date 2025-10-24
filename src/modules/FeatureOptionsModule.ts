import { getManager } from "typeorm";
export class FeatureOptions {
  //insert
  insert = async (params: any) => {
    const entityManager = getManager();
    let featureOpts = {
      name: params.name,
      description: params.description,
      price: params.price,
      is_enable: params.is_enable,
    };
    let sql = "insert into ps_m_feature_options set ?";
    const res = await entityManager.query(sql, [featureOpts]);
  };
  //update
  update = async (params: any) => {
    const entityManager = getManager();
    let featureOpts = {
      name: params.name,
      description: params.description,
      price: params.price,
      is_enable: params.is_enable,
    };
    let sql = "update ps_m_feature_options set ? where id=?";
    const res = await entityManager.query(sql, [featureOpts, params.id]);
  };
  //delete
  delete = async (params: any) => {
    const entityManager = getManager();
    let sql = "update ps_m_feature_options set is_active=? where id=?";
    const res = await entityManager.query(sql, ["0", params.id]);
  };

  //get feature options details
  get = async (req: any) => {
    try {
      const entityManager = getManager();
      var params = req.query;
      if (params.id == undefined && params.outlet_id == undefined) {
        // list all feature options
        let sql = "select * from ps_m_feature_options where is_active=?";
        const res = await entityManager.query(sql, ["1"]);
        return res;
      } else if (params.outlet_id != undefined && params.outlet_id != "") {
        //  get enabled feature options by outlet_id
        const res = await entityManager.query(
          "select * from ps_m_feature_options where is_active=?",
          ["1"]
        );
        for (let i = 0; i < res.length; i++) {
          let sql =
            "select fo.name,fo.description,fo.is_enable,fm.payment_status from ps_m_feature_outlet_mapping fm left join ps_m_feature_options fo on fm.feature_id=fo.id where fm.outlet_id=? and fo.id=?";
          const map_outlet = await entityManager.query(sql, [
            params.outlet_id,
            res[i].id,
          ]);
          res[i]["enable"] = map_outlet.length > 0 ? 1 : 0;
          res[i]["payment_status"] =
            map_outlet.length > 0 ? map_outlet[0].payment_status : 0;
        }
        return res;
      } else {
        // get by id
        let sql = "select * from ps_m_feature_options where id=?";
        const res = await entityManager.query(sql, [params.id]);
        return res;
      }
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
}
