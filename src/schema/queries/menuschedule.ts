import { GraphQLID } from "graphql";

import { ps_m_menu_schedule } from "../../entities/menuScheduleEntity";
import { MessageType } from "../typedefs/messages";
import { getManager, Like } from "typeorm";

export const GET_MENU_SCHEDULE = {
  type: MessageType,

  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { id, outlet_id, business_id } = args;
    let is_active = "1";
    var ms_datas: any;
    if (id == undefined) {
      ms_datas = await ps_m_menu_schedule.find({
        where: { is_active, business_id, outlet_id },
        order: {
          id: "DESC",
        },
      });
      if (ms_datas.length > 0) {
        for (let i = 0; i < ms_datas.length; i++) {
          let id = ms_datas[i].id;
          // get product or category details for mapped menu_schedule ids by type
          let sql =
            ms_datas[i].type == "Category"
              ? "select c.id,c.cat_name,c.cat_image from ps_t_menu_schedule_map pm inner join ps_m_category c " +
                " on c.id=pm.prod_id where menu_schedule_id  = ? "
              : " select pm.prod_id as id,pc.prod_name,pc.product_img from ps_t_menu_schedule_map pm inner join ps_m_product_hdr  pc on pc.id=pm.prod_id " +
                " where menu_schedule_id = ?";

          var result = await entityManager.query(sql, [id]);
          if (result.length > 0) {
            ms_datas[i]["scheduled_menus"] = result;
          } else {
            ms_datas[i]["scheduled_menus"] = [];
          }
        }
        let data = {
          successful: 1,
          data: ms_datas,
          message: context.contextReq.__("Success"),
        };
        return data;
      }
    } else {
      ms_datas = await ps_m_menu_schedule.find({
        where: { id, business_id, outlet_id },
      });
      if (ms_datas.length <= 0) {
        let data = {
          successful: 0,
          message: context.contextReq.__("Not Found"),
        };
        return data;
      } else {
        // get product or category details for mapped menu_schedule id by type
        let sql =
          ms_datas[0].type == "Category"
            ? "select c.id,c.cat_name,c.cat_image from ps_t_menu_schedule_map pm inner join ps_m_category c " +
              " on c.id=pm.prod_id where menu_schedule_id  = ? "
            : " select pm.prod_id as id,pc.prod_name,pc.product_img from ps_t_menu_schedule_map pm inner join ps_m_product_hdr  pc on pc.id=pm.prod_id " +
              " where menu_schedule_id = ?";
        var result = await entityManager.query(sql, [id]);
        if (result.length > 0) {
          ms_datas[0]["scheduled_menus"] = result;
        } else {
          ms_datas[0]["scheduled_menus"] = [];
        }
        let data = {
          successful: 1,
          data: ms_datas,
          message: context.contextReq.__("Success"),
        };
        return data;
      }
    }
  },
};
