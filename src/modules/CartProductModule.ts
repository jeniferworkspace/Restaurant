import { getManager } from "typeorm";
export class CartProduct {
  //insert
  insert = async (params: any) => {
    const entityManager = getManager();
    try {
      // First, get existing cart items for the customer
      /* const existingItems = await this.get({
        customer_id: params.customer_id,
        table_id: params.table_id,
        session_id: params.session_id,
      });

      // Check if item with same properties exists
      const existingItem = existingItems.find((item: any) => {
        // Check if product IDs match
        if (item.prod_id !== params.prod_id) return false;

        // Check variations match if they exist
        const existingVariation = item.variation
          ? JSON.parse(item.variation)
          : null;
        const newVariation = params.variation
          ? JSON.parse(params.variation)
          : null;

        if (existingVariation?.id !== newVariation?.id) return false;

        // Check if addonGroupData matches
        if (item.addonGroupData && params.addonGroupData) {
          const existingAddonGroups = JSON.parse(item.addonGroupData || "[]");
          const newAddonGroups = JSON.parse(params.addonGroupData || "[]");

          // Compare addonGroupData deeply
          const addonGroupsMatch = compareAddonGroups(
            existingAddonGroups,
            newAddonGroups
          );
          if (!addonGroupsMatch) return false;
        } else if (
          (item.addonGroupData && !params.addonGroupData) ||
          (!item.addonGroupData && params.addonGroupData)
        ) {
          // One has addonGroupData and the other doesn't
          return false;
        }

        // Check if addons match
        if (item.addon && params.addon) {
          const existingAddons = JSON.parse(item.addonData || "[]");
          const newAddons = JSON.parse(params.addonData || "[]");

          // Compare addon arrays
          const addonsMatch =
            existingAddons.length === newAddons.length &&
            existingAddons.every((existingAddon: any) =>
              newAddons.some(
                (newAddon: any) => existingAddon.id === newAddon.id
              )
            );

          return addonsMatch;
        } else if (
          (item.addon && !params.addon) ||
          (!item.addon && params.addon)
        ) {
          // One has addons and the other doesn't
          return false;
        }

        // If no addons, items match based on previous checks
        return true;
      });

      if (existingItem) {
        // Update quantity of existing item
        const updateSql = `
        UPDATE ps_m_cart_product 
        SET quantity = quantity + ?, 
            totalPrice = totalPrice + ? 
        WHERE id = ?
      `;

        return entityManager.query(updateSql, [
          params.quantity,
          params.totalPrice,
          existingItem.prod_cart_id,
        ]);
      } else { */
      // Insert new item
      if (params.length > 0) {
        // Convert objects to arrays of values matching the column order
        const dataArray = params.map((param: any) => [
          param.prod_id,
          param.addon,
          param.variation,
          param.addonGroupData,
          param.addon_total == undefined ? 0.0 : param.addon_total,
          param.comment,
          param.order_insert_id == undefined ? 0 : param.order_insert_id,
          param.quantity,
          param.customer_id,
          param.session_id,
          param.totalPrice,
          param.order_deliver_type,
          param.addonData,
          param.table_id == null || param.table_id == undefined
            ? 0
            : param.table_id,
        ]);

        console.log(dataArray, "dataArraydataArray");

        // Bulk insert with single query
        return entityManager.query(
          "INSERT INTO ps_m_cart_product (prod_id, addon, variation, addonGroupData, addon_total, comment, order_insert_id, quantity, customer_id, session_id, totalPrice, order_deliver_type, addonData, table_id) VALUES ?",
          [dataArray]
        );
      } else {
        const data = {
          prod_id: params.prod_id,
          addon: params.addon,
          variation: params.variation,
          addonGroupData: params.addonGroupData,
          addon_total:
            params.addon_total == undefined ? 0.0 : params.addon_total,
          comment: params.comment,
          order_insert_id:
            params.order_insert_id == undefined ? 0 : params.order_insert_id,
          quantity: params.quantity,
          customer_id: params.customer_id,
          session_id: params.session_id,
          totalPrice: params.totalPrice,
          order_deliver_type: params.order_deliver_type,
          addonData: params.addonData,
          table_id:
            params.table_id == null || params.table_id == undefined
              ? 0
              : params.table_id,
        };

        return entityManager.query("INSERT INTO ps_m_cart_product SET ?", [
          data,
        ]);
      }

      // }
    } catch (error) {
      console.log(error);
      throw error;
    }
    function compareAddonGroups(groupsA: any[], groupsB: any[]): boolean {
      if (groupsA.length !== groupsB.length) return false;

      // Sort both arrays by ID to ensure consistent comparison order
      const sortById = (a: any, b: any) => (a.id > b.id ? 1 : -1);
      const sortedA = [...groupsA].sort(sortById);
      const sortedB = [...groupsB].sort(sortById);

      for (let i = 0; i < sortedA.length; i++) {
        const groupA = sortedA[i];
        const groupB = sortedB[i];

        // Compare group properties
        if (
          groupA.id !== groupB.id ||
          groupA.title !== groupB.title ||
          groupA.required !== groupB.required ||
          groupA.type !== groupB.type
        ) {
          return false;
        }

        // Compare options
        if (!compareOptions(groupA.options, groupB.options)) {
          return false;
        }
      }

      return true;
    }

    // Helper function to compare options deeply
    function compareOptions(optionsA: any[], optionsB: any[]): boolean {
      if (optionsA.length !== optionsB.length) return false;

      // Sort both arrays by ID to ensure consistent comparison order
      const sortById = (a: any, b: any) => (a.id > b.id ? 1 : -1);
      const sortedA = [...optionsA].sort(sortById);
      const sortedB = [...optionsB].sort(sortById);

      for (let i = 0; i < sortedA.length; i++) {
        const optionA = sortedA[i];
        const optionB = sortedB[i];

        // Compare option properties
        if (
          optionA.id !== optionB.id ||
          optionA.name !== optionB.name ||
          optionA.price !== optionB.price ||
          optionA.isSelected !== optionB.isSelected
        ) {
          return false;
        }

        // Compare child options if they exist
        if (optionA.childOptions && optionB.childOptions) {
          if (!compareAddonGroups(optionA.childOptions, optionB.childOptions)) {
            return false;
          }
        } else if (
          (optionA.childOptions && !optionB.childOptions) ||
          (!optionA.childOptions && optionB.childOptions)
        ) {
          return false;
        }
      }

      return true;
    }
  };
  // Helper function to compare addon groups deeply
  update = async (params: any) => {
    const entityManager = getManager();
    try {
      // First, get existing cart items for the customer
      /*  const existingItems = await this.get({
        customer_id: params.customer_id,
        table_id: params.table_id,
        session_id: params.session_id,
      });

      // Find matching items except the one being updated
      const duplicateItem = existingItems.find((item: any) => {
        // Skip the item being updated
        if (item.prod_cart_id === params.id) return false;

        // Check if product IDs match
        if (item.prod_id !== params.prod_id) return false;

        // Check variations match if they exist
        const existingVariation = item.variation
          ? JSON.parse(item.variation)
          : null;
        const newVariation = params.variation
          ? JSON.parse(params.variation)
          : null;

        if (existingVariation?.id !== newVariation?.id) return false;

        // Check if addonGroupData matches
        if (item.addonGroupData && params.addonGroupData) {
          const existingAddonGroups = JSON.parse(item.addonGroupData || "[]");
          const newAddonGroups = JSON.parse(params.addonGroupData || "[]");

          // Compare addonGroupData deeply
          const addonGroupsMatch = compareAddonGroups(
            existingAddonGroups,
            newAddonGroups
          );
          if (!addonGroupsMatch) return false;
        } else if (
          (item.addonGroupData && !params.addonGroupData) ||
          (!item.addonGroupData && params.addonGroupData)
        ) {
          // One has addonGroupData and the other doesn't
          return false;
        }

        // Check if addons match
        if (item.addon && params.addon) {
          const existingAddons = JSON.parse(item.addonData || "[]");
          const newAddons = JSON.parse(params.addonData || "[]");

          // Compare addon arrays
          const addonsMatch =
            existingAddons.length === newAddons.length &&
            existingAddons.every((existingAddon: any) =>
              newAddons.some(
                (newAddon: any) => existingAddon.id === newAddon.id
              )
            );

          return addonsMatch;
        } else if (
          (item.addon && !params.addon) ||
          (!item.addon && params.addon)
        ) {
          // One has addons and the other doesn't
          return false;
        }

        // If no addons, items match based on previous checks
        return true;
      });

      if (duplicateItem) {
        // Merge with duplicate item and delete the current one
        const mergeSQL = `
        UPDATE ps_m_cart_product 
        SET quantity = quantity + ?, 
            totalPrice = totalPrice + ? 
        WHERE id = ?
      `;

        await entityManager.query(
          "DELETE FROM ps_m_cart_product WHERE id = ?",
          [params.id]
        );

        return entityManager.query(mergeSQL, [
          params.quantity,
          params.totalPrice,
          duplicateItem.prod_cart_id,
        ]);
      } else { */
      // No duplicate found, perform normal update
      if (params.length > 0) {
        const updatePromises = params.map((param: any) => {
          const data = {
            prod_id: param.prod_id,
            addon: param.addon,
            variation: param.variation,
            addonGroupData: param.addonGroupData,
            addon_total:
              param.addon_total == undefined ? 0.0 : param.addon_total,
            comment: param.comment,
            order_insert_id:
              param.order_insert_id == undefined ? 0 : param.order_insert_id,
            quantity: param.quantity,
            customer_id: param.customer_id,
            session_id: param.session_id,
            totalPrice: param.totalPrice,
            order_deliver_type: param.order_deliver_type,
            addonData: param.addonData,
            table_id:
              param.table_id == null || param.table_id == undefined
                ? 0
                : param.table_id,
          };
          console.log(
            data,
            param.cart_prod_id,
            " param.prod_cart_id param.prod_cart_id"
          );
          return entityManager.query(
            "UPDATE ps_m_cart_product SET ? WHERE id = ?",
            [data, param.cart_prod_id]
          );
        });
        return Promise.all(updatePromises);
      } else {
        const data = {
          prod_id: params.prod_id,
          addon: params.addon,
          variation: params.variation,
          addonGroupData: params.addonGroupData,
          addon_total:
            params.addon_total == undefined ? 0.0 : params.addon_total,
          comment: params.comment,
          order_insert_id:
            params.order_insert_id == undefined ? 0 : params.order_insert_id,
          quantity: params.quantity,
          customer_id: params.customer_id,
          session_id: params.session_id,
          totalPrice: params.totalPrice,
          order_deliver_type: params.order_deliver_type,
          addonData: params.addonData,
          table_id:
            params.table_id == null || params.table_id == undefined
              ? 0
              : params.table_id,
        };

        return entityManager.query(
          "UPDATE ps_m_cart_product SET ? WHERE id = ?",
          [data, params.prod_cart_id]
        );
      }

      // }
    } catch (error) {
      console.log(error);
      throw error;
    }

    // Helper function to compare addon groups deeply
    function compareAddonGroups(groupsA: any[], groupsB: any[]): boolean {
      if (groupsA.length !== groupsB.length) return false;

      // Sort both arrays by ID to ensure consistent comparison order
      const sortById = (a: any, b: any) => (a.id > b.id ? 1 : -1);
      const sortedA = [...groupsA].sort(sortById);
      const sortedB = [...groupsB].sort(sortById);

      for (let i = 0; i < sortedA.length; i++) {
        const groupA = sortedA[i];
        const groupB = sortedB[i];

        // Compare group properties
        if (
          groupA.id !== groupB.id ||
          groupA.title !== groupB.title ||
          groupA.required !== groupB.required ||
          groupA.type !== groupB.type
        ) {
          return false;
        }

        // Compare options
        if (!compareOptions(groupA.options, groupB.options)) {
          return false;
        }
      }

      return true;
    }

    // Helper function to compare options deeply
    function compareOptions(optionsA: any[], optionsB: any[]): boolean {
      if (optionsA.length !== optionsB.length) return false;

      // Sort both arrays by ID to ensure consistent comparison order
      const sortById = (a: any, b: any) => (a.id > b.id ? 1 : -1);
      const sortedA = [...optionsA].sort(sortById);
      const sortedB = [...optionsB].sort(sortById);

      for (let i = 0; i < sortedA.length; i++) {
        const optionA = sortedA[i];
        const optionB = sortedB[i];

        // Compare option properties
        if (
          optionA.id !== optionB.id ||
          optionA.name !== optionB.name ||
          optionA.price !== optionB.price ||
          optionA.isSelected !== optionB.isSelected
        ) {
          return false;
        }

        // Compare child options if they exist
        if (optionA.childOptions && optionB.childOptions) {
          if (!compareAddonGroups(optionA.childOptions, optionB.childOptions)) {
            return false;
          }
        } else if (
          (optionA.childOptions && !optionB.childOptions) ||
          (!optionA.childOptions && optionB.childOptions)
        ) {
          return false;
        }
      }

      return true;
    }
  };
  // delete
  delete = (params: any) => {
    const entityManager = getManager();
    let data = {
      is_active: "0",
    };
    let sql = "update ps_m_cart_product set? where id=?";
    return entityManager.query(sql, [data, params.id]);
  };
  // clear cart product
  clear_cart = (params: any) => {
    const entityManager = getManager();
    if (params.order_insert_id == 0) {
      return entityManager.query(
        `delete from ps_m_cart_product where ${
          params.session_id == undefined ||
          params.session_id == 0 ||
          params.session_id == null
            ? "customer_id=?"
            : "session_id=?"
        }`,
        [
          params.session_id == undefined ||
          params.session_id == 0 ||
          params.session_id == null
            ? params.customer_id
            : params.session_id,
        ]
      );
    } else {
      let sql =
        params.session_id != 0 && params.customer_id != 0
          ? `update ps_m_cart_product set order_insert_id= ${
              params.order_insert_id
            }, cusomer_id=${params.customer_id},session_id=0 where ${
              params.session_id == undefined ||
              params.session_id == 0 ||
              params.session_id == null
                ? "customer_id=?"
                : "session_id=?"
            }`
          : `update ps_m_cart_product set order_insert_id= ${
              params.order_insert_id
            },item_exists= '${params.item_exists}' where ${
              params.session_id == undefined ||
              params.session_id == 0 ||
              params.session_id == null
                ? "customer_id=?"
                : "session_id=?"
            }`;
      return entityManager.query(sql, [
        params.session_id == undefined ||
        params.session_id == 0 ||
        params.session_id == null
          ? params.customer_id
          : params.session_id,
      ]);
    }
  };
  // get cart details
  get = async (params: any) => {
    const entityManager = getManager();
    var sql = `SELECT a.variation_list,a.price as product_unit_price,a.unit,a.unit_value,a.is_addon_group_enabled,a.addonGroup,pc.addon_total,pc.session_id,pc.addonGroupData,oi.prepared_count,oi.is_take_away_item,oi.return_totalPrice,oi.is_combo as combo_id,oi.addOnTotal,oi.id as item_id,oi.is_combo,pc.id as prod_cart_id,oi.return_quantity,a.cooking_time,oi.total_price,o.kotStatus,o.order_status,pc.prod_id,pc.item_exists,pc.customer_id,pc.table_id,pc.totalPrice,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,pc.addonData,pc.quantity,pc.comment,pc.addon,pc.variation,pc.order_insert_id,d.disc_name,a.spl_notes,a.id,a.cat_id,a.sub_cat_id,a.disc_type_id,a.is_favorite,a.disc_amount,a.is_taxable, a.min_qty,a.product_img,a.available_qty,a.price,a.spl_notes,a.type,a.is_enable_online,a.is_generic,(CASE  WHEN a.is_generic = '1' THEN  CASE  WHEN oi.generic_name IS NULL THEN 'manual' ELSE oi.generic_name END ELSE a.prod_name END) AS prod_name,oi.generic_name,oi.status,oi.addon as addOnArray,(CASE WHEN a.is_generic = '1' THEN 'Manual' WHEN oi.is_combo <> 0 THEN 'Combo Items' ELSE cat.name END) as main_cat_name,cat.order_by as main_cat_order_no,cat.id as main_cat_id,a.addon as addon_list,oi.kotstatus,c.cat_name,oi.variPrice,a.item_type
    FROM ps_m_cart_product pc left join ps_m_product_hdr a on pc.prod_id=a.id left join ps_m_main_category cat on a.main_cat_id=cat.id left join ps_m_category c on a.cat_id = c.id 
    left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_order_hdr o on o.id=pc.order_insert_id left join ps_m_order_item oi on o.id=oi.o_hdr_id and oi.prod_id=pc.prod_id
	  where ${
      params.session_id == undefined ||
      params.session_id == 0 ||
      params.session_id == null
        ? `pc.customer_id=?`
        : `pc.session_id=?`
    } and pc.is_active='1' and pc.table_id=? group by pc.id order by pc.id asc`;
    try {
      var cart_data = await entityManager.query(sql, [
        params.session_id == undefined ||
        params.session_id == 0 ||
        params.session_id == null
          ? params.customer_id
          : params.session_id,
        params.table_id == undefined ? 0 : params.table_id,
      ]);
      return cart_data;
    } catch (error) {
      console.log(error);
      return error;
    }
  };
}
