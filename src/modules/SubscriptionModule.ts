import { getManager } from "typeorm";
export class Subscription {
  //insert
  insert = async (params: any) => {
    const entityManager = getManager();
    let subscription_payment = {
      subscription_no: params.subscription_no,
      // total_price: params.total_price,
      due_date: params.due_date,
      start_date: params.start_date,
      end_date: params.end_date,
      business_id: params.business_id,
      outlet_id: params.outlet_id,
      gst: params.gst,
      product_price: params.product_price,
    };
    let sql = "";
    let values = [];
    if (
      params.addition_amount == 0 &&
      params.subtract_amout == 0 &&
      !params.s_h_id
    ) {
      sql =
        "UPDATE ps_m_subscription SET total_price = COALESCE(total_price, 0) + ? WHERE id = ?";
      values.push(params.total_price, params.id);
    }
    // Case 1: Insert when no ID

    // Case 2: Update total_price by full total_price when no addition or subtract

    // Case 3: Add only addition_amount
    else if (params.addition_amount != 0 && params.s_h_id) {
      sql =
        "UPDATE ps_m_subscription SET total_price = COALESCE(total_price, 0) + ? WHERE id = ?";
      values.push(params.addition_amount, params.id);
    }

    // Case 4: Subtract subtract_amount
    else if (params.subtract_amout != 0 && params.s_h_id) {
      sql =
        "UPDATE ps_m_subscription SET total_price = COALESCE(total_price, 0) - ? WHERE id = ?";
      values.push(params.subtract_amout, params.id);
    } else if (params.id === undefined || params.id === "") {
      sql = "INSERT INTO ps_m_subscription SET ?";
      values.push(subscription_payment);
    }
    // Case 5: Default full update
    else {
      sql = "UPDATE ps_m_subscription SET ? WHERE id = ?";
      values.push(subscription_payment, params.id);
    }
    await entityManager
      .query(sql, values)
      .then(async (result) => {
        var feature: any = [];
        var f_ids = "";
        feature = params.feature_options.split(",");
        for (let i = 0; i < feature.length; i++) {
          await entityManager
            .query(
              "select * from ps_m_feature_outlet_mapping where outlet_id=? and feature_id=? ",
              [params.outlet_id, feature[i]]
            )
            .then(async (is_exits) => {
              //save id to insert subscription history table
              if (is_exits.length > 0) {
                if (is_exits[0].payment_status != "1") {
                  f_ids = f_ids + feature[i] + ",";
                }
              } else {
                f_ids = f_ids + feature[i] + ",";
              }
              // if feature enable without paid, update paid status else insert feature with paid status in mapping table
              is_exits.length > 0
                ? await entityManager.query(
                    "update ps_m_feature_outlet_mapping set payment_status='1' where outlet_id=? and feature_id=?",
                    [params.outlet_id, feature[i]]
                  )
                : await entityManager.query(
                    "insert into ps_m_feature_outlet_mapping (outlet_id,feature_id,payment_status) values (?,?,?)",
                    [params.outlet_id, feature[i], "1"]
                  );

              if (i == feature.length - 1) {
                // maintain history of each payments in subscription payment history tables
                if (
                  params.addition_amount !== undefined &&
                  params.subtract_amout !== undefined
                ) {
                  let subscription_history = {
                    subscription_id:
                      params.id == undefined || params.id == ""
                        ? result.insertId
                        : params.id,
                    price: params.total_price,
                    start_date: params.payment_start_date,
                    end_date: params.payment_end_date,
                    status:
                      params.status == "Completed" || params.status == "Pending"
                        ? params.status
                        : "Success",
                    card_no:
                      params.card_no == undefined || params.card_no == null
                        ? "12345"
                        : params.card_no,
                    feature_id: f_ids.slice(0, -1),
                  };
                  let sql = params.s_h_id
                    ? "update ps_m_subscription_history set ? where id = ?"
                    : "insert into ps_m_subscription_history set ?";
                  await entityManager
                    .query(sql, [subscription_history, params.s_h_id])
                    .then(async (sub_history) => {
                      return result;
                    })
                    .catch((error) => {
                      console.log(error);
                      return 0;
                    });
                } else {
                  return result;
                }
              }
            })
            .catch((error) => {
              console.log(error);
              return 0;
            });
        }
      })
      .catch((error) => {
        console.log(error);
        return 0;
      });
    // }

    // if id is exists for outlet just update amount and insert payment in history table
  };

  //get feature options details
  get = async (req: any) => {
    if (req.query.s_h_id) {
      const entityManager = getManager();
      let sql =
        "select id,subscription_no,product_price,gst,total_price,due_date,start_date,end_date from ps_m_subscription where id=?";
      const res = await entityManager.query(sql, [req.query.s_h_id]);
      const s_history = await entityManager.query(
        "select sh.id as s_h_id,sh.price as paid_amount,sh.card_no,sh.status,sh.feature_id,sh.start_date as payment_start_date,sh.end_date as payment_end_date from ps_m_subscription_history sh where subscription_id = ?",
        [req.query.s_h_id]
      );
      res[0]["subscription_histroy"] = s_history;
      return res;
    } else if (req.query.id) {
      const entityManager = getManager();
      let sql =
        "select b.id,a.status,a.price,a.card_no,a.feature_id,a.start_date as payment_start_date,a.end_date as payment_end_date,b.subscription_no,b.product_price,b.gst,b.total_price,b.due_date,b.start_date,b.end_date from ps_m_subscription_history a left join ps_m_subscription b on a.subscription_id=b.id where a.id=?";
      const res = await entityManager.query(sql, [req.query.id]);
      if (
        res.length > 0 &&
        res.feature_id != "0" &&
        res.feature_id != null &&
        res.feature_id != ""
      ) {
        res[0]["features"] =
          res.length > 0 &&
          res[0].feature_id !== "" &&
          res[0].feature_id !== undefined
            ? await entityManager.query(
                "select id,name,description,is_enable,price from ps_m_feature_options where id in (" +
                  res[0].feature_id +
                  ")",
                []
              )
            : [];
      }
      return res;
    } else if (req.query.id == undefined || req.query.id == "") {
      const entityManager = getManager();
      let sql =
        "select id,subscription_no,product_price,gst,total_price,due_date,start_date,end_date from ps_m_subscription where business_id=? and outlet_id=?";
      const res = await entityManager.query(sql, [
        req.query.business_id,
        req.query.outlet_id,
      ]);
      if (res.length > 0) {
        const s_history = await entityManager.query(
          "select sh.id as s_h_id,sh.price as paid_amount,sh.card_no,sh.status,sh.feature_id,sh.start_date as payment_start_date,sh.end_date  as payment_end_date from ps_m_subscription_history sh where subscription_id = ?",
          [res[0].id]
        );
        for (let i = 0; i < s_history.length; i++) {
          if (
            s_history[i].feature_id != "0" &&
            s_history[i].feature_id != null &&
            s_history[i].feature_id != ""
          ) {
            const features = await entityManager.query(
              "select id,name,description,is_enable,price from ps_m_feature_options where id in (" +
                s_history[i].feature_id +
                ")",
              []
            );
            s_history[i]["features"] = features;
          } else {
            s_history[i]["features"] = [];
          }
        }
        res[0]["subscription_histroy"] = s_history;
      }
      return res;
    }
  };
}
