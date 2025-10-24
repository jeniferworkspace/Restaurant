// UnitUploadModule.ts
import { getManager } from "typeorm";

export class FileUpload {
  // Download unit data
  download_unit = async (params: any) => {
    const entityManager = getManager();
    const unitSql = `
      SELECT 
        id,
        unit,
        description,
        is_active
      FROM ps_m_unit 
      WHERE business_id = ? 
        AND outlet_id = ?
      ORDER BY id DESC
    `;

    try {
      let unit_res = await entityManager.query(unitSql, [
        params.business_id,
        params.outlet_id,
      ]);

      let data = {
        units: unit_res,
      };
      return data;
    } catch (error) {
      console.log(error);
      return 0;
    }
  };

  // Insert new unit
  insert_unit = (unit_data: any) => {
    const entityManager = getManager();
    
    let sql = `
      INSERT INTO ps_m_unit (
        unit, 
        description, 
        is_active, 
        business_id, 
        outlet_id
      ) 
      VALUES (
        '${unit_data.unit}', 
        '${unit_data.description}', 
        '${unit_data.is_active}', 
        '${unit_data.business_id}', 
        '${unit_data.outlet_id}'
      )
    `;
    
    return entityManager.query(sql, []);
  };

  // Update existing unit
  update_unit = (unit_data: any) => {
    const entityManager = getManager();
    
    let sql = `
      UPDATE ps_m_unit 
      SET 
        unit = '${unit_data.unit}', 
        description = '${unit_data.description}', 
        is_active = '${unit_data.is_active}'
      WHERE id = '${unit_data.id}'
        AND business_id = '${unit_data.business_id}'
        AND outlet_id = '${unit_data.outlet_id}'
    `;
    
    return entityManager.query(sql, []);
  };
}