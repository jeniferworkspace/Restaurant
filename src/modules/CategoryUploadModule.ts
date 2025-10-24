// CategoryUploadModule.ts
import { getManager } from "typeorm";

export class FileUpload {
  // Download category data
  download_category = async (params: any) => {
    const entityManager = getManager();
    const categorySql = `
      SELECT 
        id,
        description,
        cat_name,
        is_active
      FROM ps_m_inventory_category 
      WHERE business_id = ? 
        AND outlet_id = ?
      ORDER BY id DESC
    `;

    try {
      let category_res = await entityManager.query(categorySql, [
        params.business_id,
        params.outlet_id,
      ]);

      let data = {
        categories: category_res,
      };
      return data;
    } catch (error) {
      console.log(error);
      return 0;
    }
  };

  // Insert new category
  insert_category = (category_data: any) => {
    const entityManager = getManager();
    
    let sql = `
      INSERT INTO ps_m_inventory_category (
        description,
        cat_name,  
        is_active, 
        business_id, 
        outlet_id
      ) 
      VALUES (
        '${category_data.description}',
        '${category_data.cat_name}',  
        '${category_data.is_active}', 
        '${category_data.business_id}', 
        '${category_data.outlet_id}'
      )
    `;
    
    return entityManager.query(sql, []);
  };

  // Update existing category
  update_category = (category_data: any) => {
    const entityManager = getManager();
    
    let sql = `
      UPDATE ps_m_inventory_category 
      SET 
        description = '${category_data.description}',
        cat_name = '${category_data.cat_name}',  
        is_active = '${category_data.is_active}'
      WHERE id = '${category_data.id}'
        AND business_id = '${category_data.business_id}'
        AND outlet_id = '${category_data.outlet_id}'
    `;
    
    return entityManager.query(sql, []);
  };
}