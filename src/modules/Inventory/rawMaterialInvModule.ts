import { getManager } from "typeorm";

/**
 * RawMaterial Model
 * Handles database operations for ps_m_materials table
 */
export class RawMaterial {
  /**
   * Get raw materials
   * Fetches single material by ID or all materials by business/outlet
   */
  get = async (req: any) => {
    const entityManager = getManager();
    try {
      const { id } = req.params;

      const baseSelect = `
        SELECT 
          id,
          name,
          material_description,
          category_id,
          order_field,
          base_unit,
          procurement_unit,
          procurement_pack_size,
          min_stock,
          min_stock_unit,
          optimal_stock_level,
          optimal_stock_unit,
          barcode_shortcode,
          tax_scheme,
          gst_or_vat_percent,
          is_perishable,
          expiry_date,
          default_unit_cost,
          loss,               -- ✅ Separate loss column
          wastage,            -- ✅ Separate wastage column
          update_online_orders,
          conversion_quantity_from,
          conversion_quantity_to,
          created_by,
          business_id,
          outlet_id,
          c_ts AS created_at,
          u_ts AS updated_at
        FROM ps_m_materials
        WHERE is_active = '1'
      `;

      if (!id) {
        return await entityManager.query(baseSelect + ` ORDER BY name`, []);
      } else {
        return await entityManager.query(baseSelect + ` AND id = ?`, [id]);
      }
    } catch (error) {
      return {
        status: 0,
        err: error,
      };
    }
  };

  /**
   * Insert new raw material
   */
  insert = async (params: any) => {
    const entityManager = getManager();
    try {
      const material = {
        name: params.name,
        material_description: params.material_description || null,
        category_id: params.category_id || null,
        order_field: params.order_field || null,
        base_unit: params.base_unit,
        procurement_unit: params.procurement_unit || null,
        procurement_pack_size: params.procurement_pack_size || null,
        min_stock: params.min_stock || null,
        min_stock_unit: params.min_stock_unit || null,
        optimal_stock_level: params.optimal_stock_level || null,
        optimal_stock_unit: params.optimal_stock_unit || null,
        barcode_shortcode: params.barcode_shortcode || null,
        tax_scheme: params.tax_scheme || null,
        gst_or_vat_percent: params.gst_or_vat_percent || 0,
        is_perishable: params.is_perishable || false,
        expiry_date: params.expiry_date || null,
        default_unit_cost: params.default_unit_cost || 0,
        loss: params.loss ?? 0,         // ✅ Separate loss column
        wastage: params.wastage ?? 0,   // ✅ Separate wastage column
        update_online_orders: params.update_online_orders || false,
        conversion_quantity_from: params.conversion_quantity_from || null,
        conversion_quantity_to: params.conversion_quantity_to || null,
        created_by: params.created_by || null,
        business_id: params.business_id,  // ✅ Added required field
        outlet_id: params.outlet_id,      // ✅ Added required field
        is_active: '1',
      };

      const sql = `INSERT INTO ps_m_materials SET ?`;
      return await entityManager.query(sql, [material]);
    } catch (error) {
      return {
        status: 0,
        err: error,
      };
    }
  };

  /**
   * Update raw material
   */
  update = async (params: any, id: string) => {
    const entityManager = getManager();
    try {
      const material: any = {
        name: params.name,
        base_unit: params.base_unit,
      };

      // Optional fields
      if (params.material_description !== undefined) material.material_description = params.material_description;
      if (params.category_id !== undefined) material.category_id = params.category_id;
      if (params.order_field !== undefined) material.order_field = params.order_field;
      if (params.procurement_unit !== undefined) material.procurement_unit = params.procurement_unit;
      if (params.procurement_pack_size !== undefined) material.procurement_pack_size = params.procurement_pack_size;
      if (params.min_stock !== undefined) material.min_stock = params.min_stock;
      if (params.min_stock_unit !== undefined) material.min_stock_unit = params.min_stock_unit;
      if (params.optimal_stock_level !== undefined) material.optimal_stock_level = params.optimal_stock_level;
      if (params.optimal_stock_unit !== undefined) material.optimal_stock_unit = params.optimal_stock_unit;
      if (params.barcode_shortcode !== undefined) material.barcode_shortcode = params.barcode_shortcode;
      if (params.tax_scheme !== undefined) material.tax_scheme = params.tax_scheme;
      if (params.gst_or_vat_percent !== undefined) material.gst_or_vat_percent = params.gst_or_vat_percent;
      if (params.is_perishable !== undefined) material.is_perishable = params.is_perishable;
      if (params.expiry_date !== undefined) material.expiry_date = params.expiry_date;
      if (params.default_unit_cost !== undefined) material.default_unit_cost = params.default_unit_cost;

      if (params.loss !== undefined) material.loss = params.loss;        // ✅ Separate loss column
      if (params.wastage !== undefined) material.wastage = params.wastage; // ✅ Separate wastage column

      if (params.update_online_orders !== undefined) material.update_online_orders = params.update_online_orders;
      if (params.conversion_quantity_from !== undefined) material.conversion_quantity_from = params.conversion_quantity_from;
      if (params.conversion_quantity_to !== undefined) material.conversion_quantity_to = params.conversion_quantity_to;
      if (params.business_id !== undefined) material.business_id = params.business_id;  // ✅ Added
      if (params.outlet_id !== undefined) material.outlet_id = params.outlet_id;        // ✅ Added

      const sql = `UPDATE ps_m_materials SET ? WHERE id = ?`;
      return await entityManager.query(sql, [material, id]);
    } catch (error) {
      return {
        status: 0,
        err: error,
      };
    }
  };

  /**
   * Delete raw material (soft delete)
   */
  delete = async (id: string) => {
    const entityManager = getManager();
    try {
      const sql = `UPDATE ps_m_materials SET is_active = '0' WHERE id = ?`;
      return await entityManager.query(sql, [id]);
    } catch (error) {
      return {
        status: 0,
        err: error,
      };
    }
  };
}