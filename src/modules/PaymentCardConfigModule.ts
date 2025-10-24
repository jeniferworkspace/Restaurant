import { getManager } from "typeorm";

class PaymentCardConfigModel {
  /**
   * Insert a new payment configuration record
   * @param req Request with connection and body containing all payment config data
   * @returns Promise with query result
   */
  async insert(req: any) {
    const entityManager = getManager();
    // Ensure type field is set
    if (!req.body.type) {
      throw new Error("Payment type is required (stripe, dojo, or other)");
    }

    const sql = `INSERT INTO ps_m_payment_card_config SET ?`;
    return entityManager.query(sql, [req.body]);
  }

  /**
   * Get all payment configurations for a business and outlet
   * @param business_id Business ID
   * @param outlet_id Outlet ID
   * @param type Optional payment type filter
   * @returns Promise with all matching payment configurations
   */
  async getAll(business_id: any, outlet_id: any, type?: any, tm_id?: any) {
    const entityManager = getManager();
    let sql = `SELECT * FROM ps_m_payment_card_config WHERE business_id = ? AND outlet_id = ?`;
    const params = [business_id, outlet_id];

    if (type) {
      sql += ` AND type = ?`;
      params.push(type);
    }
    if (tm_id) {
      sql += ` AND tm_id = ?`;
      params.push(tm_id);
    }
    const result = await entityManager.query(sql, params);
    return result;
  }

  /**
   * Get payment configuration by ID
   * @param req Request with database connection
   * @param id Configuration ID
   * @returns Promise with single configuration or null
   */
  async getById(req: any, id: number) {
    const entityManager = getManager();
    const sql = `SELECT * FROM ps_m_payment_card_config WHERE id = ?`;
    return await entityManager.query(sql, [id]);
  }

  async validatedata(param: any) {
    const entityManager = getManager();
    let sql = `SELECT * FROM ps_m_payment_card_config WHERE business_id=? and outlet_id=? AND is_active = '1' `;
    const params = [param.business_id, param.outlet_id];
    console.log(param);
    if (param.id) {
      sql += ` AND id <> ?`;
      params.push(param.id);
    }
    if (param.terminal_name) {
      sql += ` AND (terminal_name = ?`;
      params.push(param.terminal_name);
    }
    if (param.terminal_id) {
      sql += ` OR terminal_id = ?`;
      params.push(param.terminal_id);
    }
    if (param.tm_id) {
      sql += ` OR tm_id = ?`;
      params.push(param.tm_id);
    }
    if (param.serial_number) {
      sql += ` OR serial_number = ? )`;
      params.push(param.serial_number);
    }
    if (param.publishable_key) {
      sql += ` AND ( publishable_key = ?`;
      params.push(param.publishable_key);
    }
    if (param.secret_key) {
      sql += ` OR secret_key = ? )`;
      params.push(param.secret_key);
    }
    return await entityManager.query(sql, params);
  }

  /**
   * Get payment configuration by type for a business and outlet
   * @param req Request with database connection
   * @param type Payment type (stripe, dojo, other)
   * @param business_id Business ID
   * @param outlet_id Outlet ID
   * @returns Promise with configuration or null
   */
  async getByType(
    req: any,
    type: string,
    business_id: number,
    outlet_id: number
  ) {
    const entityManager = getManager();
    const sql = `SELECT * FROM ps_m_payment_card_config WHERE type = ? AND business_id = ? AND outlet_id = ?`;
    const [rows] = await entityManager.query(sql, [
      type,
      business_id,
      outlet_id,
    ]);
    return rows.length ? rows[0] : null;
  }

  /**
   * Update payment configuration
   * @param req Request with database connection
   * @param id Configuration ID
   * @param params Parameters to update
   * @returns Promise with query result
   */
  async update(req: any, id: number, params: any) {
    const entityManager = getManager();
    const sql = `UPDATE ps_m_payment_card_config SET ? WHERE id = ?`;
    return await entityManager.query(sql, [params, id]);
  }
  async updateIntent(intent_id: number, id: any) {
    const entityManager = getManager();
    const sql = `UPDATE ps_m_order_hdr SET transaction_id=? WHERE id = ?`;
    return await entityManager.query(sql, [intent_id, id]);
  }

  /**
   * Delete payment configuration
   * @param req Request with database connection
   * @param id Configuration ID
   * @returns Promise with query result
   */
  async delete(req: any, id: number) {
    const entityManager = getManager();
    const sql = `DELETE FROM ps_m_payment_card_config WHERE id = ?`;
    return await entityManager.query(sql, [id]);
  }

  async order_by_intent(param: any) {
    const entityManager = getManager();
    let sql: any;
    if (param.intent_id) {
      let data = await entityManager.query(
        "SELECT * FROM ps_m_transactions WHERE payment_intent_id = ?",
        [param.intent_id]
      );
      data =
        data.length == 1
          ? await entityManager.query(
              "select * from ps_m_order_hdr where id=?",
              [data[0].order_id]
            )
          : await entityManager.query(
              "select * from ps_m_order_hdr where transaction_id=?",
              [param.intent_id]
            );
      return data;
    } else if (param.order_id) {
      sql = `select * from ps_m_order_hdr where id=?`;
      return await entityManager.query(sql, [param.order_id]);
    }
  }
}

export default new PaymentCardConfigModel();
