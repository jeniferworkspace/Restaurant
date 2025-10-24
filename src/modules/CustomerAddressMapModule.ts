import { getManager } from "typeorm";
export class CustomerAddressMap {
  //get
  get = async (params: any) => {
    const entityManager = getManager();
    let sql =
      params.id == undefined
        ? "select * from ps_m_customer_address_map where is_active='1' and customer_id = ?"
        : "select * from ps_m_customer_address_map where id = ?";
    return entityManager.query(
      sql,
      params.id == undefined ? [params.customer_id] : [params.id]
    );
  };

  // insert
  insert = (params: any) => {
    const entityManager = getManager();
    let data = {
      address: params.address,
      is_primary: params.is_primary,
      customer_id: params.customer_id,
      country: params.country,
      state: params.state,
      city: params.city,
      postcode: params.postcode,
      address2: params.address2,
      street_name: params.street_name,
    };
    let sql = "insert into ps_m_customer_address_map set ?";
    //is option place in set primary address while insert option uncomment the bellow code
    /*   params.is_primary == "1"
       ? entityManager.query(
           "update ps_m_customer_address_map set is_primary='0' where id <> ?",
           [id]
         )
       : ""; */
    return entityManager.query(sql, [data]);
  };

  // update
  update = async (params: any, id: any) => {
    const entityManager = getManager();
    let data = {
      address: params.address,
      is_primary: params.is_primary,
      country: params.country,
      state: params.state,
      city: params.city,
      postcode: params.postcode,
      address2: params.address2,
      street_name: params.street_name,
    };
    let sql = "update ps_m_customer_address_map set ? where id = ? ";
    if (params.is_primary == "1") {
      entityManager
        .query(
          "update ps_m_customer_address_map set is_primary='0' where id <> ? AND customer_id = ?",
          [id, params.customer_id]
        )
        .then((result) => {
          return entityManager.query(sql, [data, id]);
        })
        .catch((error) => {
          console.log(error);
        });
    } else {
      return entityManager.query(sql, [data, id]);
    }
  };

  // delete
  delete = async (params: any) => {
    const entityManager = getManager();
    var sql = "update ps_m_customer_address_map set is_active=? where id=?";
    return await entityManager.query(sql, ["0", params.id]);
  };
}
