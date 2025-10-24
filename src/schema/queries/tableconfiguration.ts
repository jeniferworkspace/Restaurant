/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { getManager } from "typeorm";
import { MessageType } from "../typedefs/messages";
import { Order } from "../../modules/OrderModule";
import { tableReservation } from "../../modules/TableReservationModule";

//table configuration
export const GET_TABLECONFIGURATION = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    area_id: { type: GraphQLID },
    floor_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { id, area_id, floor_id, business_id, outlet_id } = args;
    let is_active = "1";
    var table_data: any;
    if (id == undefined) {
      if (id) {
        let sql =
          "select tc.id,table_name,seating_capacity,waiter_name,is_ac,status,order_id,tc.main_tbl_id from ps_m_table_config_area cta" +
          " join ps_m_table_configuration tc on cta.id = tc.area " +
          "join ps_m_table_config_floor tcf on tcf.id=cta.floor where  tc.id = ? order by tc.id desc";
        table_data = await entityManager.query(sql, [id]);
        let data = {
          successful: 1,
          data: table_data,
        };
        return data;
      } else {
        let sql = `SELECT 
              tc.id,
              tc.main_tbl_id,
              table_name,
              seating_capacity,
              waiter_name,
              o.kotstatus,  
              o.qr_order_cus_status,
              o.ac_charge,
              c.first_name as customer_name,
              (
                SELECT COUNT(oi.id) 
                FROM ps_m_order_item oi 
                WHERE oi.o_hdr_id = tc.order_id AND oi.status in ('Settled','Draft')
              ) as item_count,
              is_ac,
              IF(tc.status = '1' && date(o.c_ts) = curdate(), tc.status, '0') AS status,
              tc.order_id,
              COALESCE(COUNT(mto.id), 0) AS total_split_count,
              COALESCE(SUM(CASE WHEN mto.order_id != 0 THEN 1 ELSE 0 END), 0) AS occupied_table_orders
          FROM 
              ps_m_table_config_area cta
          JOIN 
              ps_m_table_configuration tc ON cta.id = tc.area
          JOIN 
              ps_m_table_config_floor tcf ON tcf.id = cta.floor
          LEFT JOIN 
              ps_m_order_hdr o ON tc.order_id = o.id
          LEFT JOIN ps_m_customers c ON o.customer_id = c.id
          LEFT JOIN 
              ps_m_table_orders mto ON mto.table_id = tc.id and mto.is_active='1'
          WHERE 
              tc.area = ? 
              AND cta.floor = ? 
              AND tc.is_active = ? 
              AND tc.business_id = ? 
              AND tc.outlet_id = ?
              AND tc.is_active='1'
          GROUP BY 
              tc.id, 
              tc.table_name, 
              tc.seating_capacity, 
              tc.waiter_name, 
              tc.is_ac, 
              tc.status, 
              tc.order_id`;

        table_data = await entityManager.query(sql, [
          area_id,
          floor_id,
          is_active,
          business_id,
          outlet_id,
        ]);

        const currentTime = new Date(
          new Date().getTime() + 5.5 * 60 * 60 * 1000
        );

        const processedData = await Promise.all(
          table_data.map(async (item: any) => {
            // Get split tables from your existing method
            let orderObj = new Order();
            let tblReservation = new tableReservation();

            const split_tbls = await orderObj.tbl_orders({
              business_id: business_id,
              outlet_id: outlet_id,
              table_id: item.id,
            });

            // Get table reservation info
            const tbl_reservation = await tblReservation.get(
              { business_id: business_id, outlet_id: outlet_id },
              item.id
            );

            // Default values for booking status and allocation time
            let booking_status = "0";
            let tbl_allocate_time = "0";

            // Process reservation data if available
            if (tbl_reservation && tbl_reservation.length > 0) {
              tbl_reservation.forEach((tbl_reserve: any) => {
                const reservationDate = new Date(tbl_reserve.date);
                const reservationTime = tbl_reserve.time.split(":").map(Number);

                // Set to same day as reservation
                const reservationDateTime = new Date(
                  reservationDate.getFullYear(),
                  reservationDate.getMonth(),
                  reservationDate.getDate(),
                  reservationTime[0],
                  reservationTime[1],
                  reservationTime[2] || 0
                );

                const endTime = new Date(
                  reservationDateTime.getTime() + 30 * 60 * 1000
                );
                const allocateTime = new Date(
                  reservationDateTime.getTime() - 15 * 60 * 1000
                );

                // Check if current time falls within reservation window
                if (
                  currentTime >= reservationDateTime &&
                  currentTime <= endTime
                ) {
                  booking_status = "1";
                }

                // Check if current time falls within allocation window
                if (
                  currentTime >= allocateTime &&
                  currentTime < reservationDateTime
                ) {
                  tbl_allocate_time = "1";
                }
              });
            }

            // Return the item with additional properties
            return {
              ...item,
              booking_status,
              tbl_allocate_time,
              tbl_reservation,
              split_tables:
                split_tbls.length > 0
                  ? split_tbls
                  : [
                      {
                        id: 0,
                        table_id: item.id,
                        table_name: item.table_name,
                        kotstatus: null,
                        order_status: null,
                        order_id: 0,
                        order_no: null,
                        item_count: 0,
                        is_split_table: "0",
                        split_table_name: "",
                      },
                    ],
            };
          })
        );

        // Return processed data
        let data = {
          successful: 1,
          data: processedData,
        };
        return data;
      }
    } else {
      // Main table query - simplified without complex joins
      let sql = `SELECT 
                  tc.id,
                  tc.main_tbl_id,
                  table_name,
                  seating_capacity,
                  waiter_name,
                  o.kotstatus,  
                  o.qr_order_cus_status,
                  o.ac_charge,
                  c.first_name as customer_name,
                  (
                    SELECT COUNT(oi.id) 
                    FROM ps_m_order_item oi 
                    WHERE oi.o_hdr_id = tc.order_id AND oi.status in ('Settled','Draft')
                  ) as item_count,
                  is_ac,
                  IF(tc.status = '1' && date(o.c_ts) = curdate(), tc.status, '0') AS status,
                  tc.order_id,
                  COALESCE(COUNT(mto.id), 0) AS total_split_count
              FROM 
                  ps_m_table_config_area cta
              JOIN 
                  ps_m_table_configuration tc ON cta.id = tc.area
              JOIN 
                  ps_m_table_config_floor tcf ON tcf.id = cta.floor
              LEFT JOIN 
                  ps_m_order_hdr o ON tc.order_id = o.id
              LEFT JOIN 
                  ps_m_customers c ON o.customer_id = c.id
              LEFT JOIN 
                  ps_m_table_orders mto ON mto.table_id = tc.id AND mto.is_active = '1'
              WHERE 
                  tc.id = ?
              GROUP BY 
                  tc.id, 
                  tc.table_name, 
                  tc.seating_capacity, 
                  tc.waiter_name, 
                  tc.is_ac, 
                  tc.status, 
                  tc.order_id`;

      table_data = await entityManager.query(sql, [id]);
      console.log("Main table data:", table_data);

      // Separate query to get order status counts for this table
      let orderCountsSql = `SELECT 
                            COALESCE(COUNT(CASE WHEN oh.order_status = 1 AND DATE(oh.c_ts) = CURDATE() THEN 1 END), 0) AS pending_order_count,
                            COALESCE(COUNT(CASE WHEN oh.order_status = 2 AND DATE(oh.c_ts) = CURDATE() THEN 1 END), 0) AS kot_order_count,
                            COALESCE(COUNT(CASE WHEN oh.order_status = 3 AND DATE(oh.c_ts) = CURDATE() THEN 1 END), 0) AS kot_ready_count,
                            COALESCE(COUNT(CASE WHEN oh.order_status = 5 AND DATE(oh.c_ts) = CURDATE() THEN 1 END), 0) AS cancelled_order_count,
                            COALESCE(COUNT(CASE WHEN DATE(oh.c_ts) = CURDATE() THEN 1 END), 0) AS total_order_count
                        FROM
                            ps_m_order_hdr oh 
                        WHERE 
                            oh.table_id = ? AND oh.is_active = '1'`;

      const orderCounts = await entityManager.query(orderCountsSql, [id]);
      console.log("Order counts:", orderCounts);

      const currentTime = new Date(new Date().getTime() + 5.5 * 60 * 60 * 1000);
      const processedData = await Promise.all(
        table_data.map(async (item: any) => {
          // Get split tables from your existing method
          let orderObj = new Order();
          let tblReservation = new tableReservation();

          const split_tbls = await orderObj.tbl_orders({
            business_id: business_id,
            outlet_id: outlet_id,
            table_id: item.id,
          });

          // Get table reservation info
          const tbl_reservation = await tblReservation.get(
            { business_id: business_id, outlet_id: outlet_id },
            item.id
          );

          // Default values for booking status and allocation time
          let booking_status = "0";
          let tbl_allocate_time = "0";

          // Process reservation data if available
          if (tbl_reservation && tbl_reservation.length > 0) {
            tbl_reservation.forEach((tbl_reserve: any) => {
              const reservationDate = new Date(tbl_reserve.date);
              const reservationTime = tbl_reserve.time.split(":").map(Number);

              // Set to same day as reservation
              const reservationDateTime = new Date(
                reservationDate.getFullYear(),
                reservationDate.getMonth(),
                reservationDate.getDate(),
                reservationTime[0],
                reservationTime[1],
                reservationTime[2] || 0
              );

              const endTime = new Date(
                reservationDateTime.getTime() + 30 * 60 * 1000
              );
              const allocateTime = new Date(
                reservationDateTime.getTime() - 15 * 60 * 1000
              );

              // Check if current time falls within reservation window
              if (
                currentTime >= reservationDateTime &&
                currentTime <= endTime
              ) {
                booking_status = "1";
              }

              // Check if current time falls within allocation window
              if (
                currentTime >= allocateTime &&
                currentTime < reservationDateTime
              ) {
                tbl_allocate_time = "1";
              }
            });
          }

          // Merge order counts with table data
          const orderCountsData =
            orderCounts.length > 0
              ? orderCounts[0]
              : {
                  occupied_table_orders: 0,
                  pending_order_count: 0,
                  kot_order_count: 0,
                  kot_ready_count: 0,
                  cancelled_order_count: 0,
                  total_order_count: 0,
                };

          // Return the item with additional properties including order counts
          return Object.assign({}, item, {
            booking_status,
            tbl_allocate_time,
            tbl_reservation,
            ...orderCountsData, // Spread the order counts
            split_tables:
              split_tbls.length > 0
                ? split_tbls
                : [
                    {
                      id: 0,
                      table_id: item.id,
                      table_name: item.table_name,
                      kotstatus: null,
                      order_status: null,
                      order_id: 0,
                      order_no: null,
                      item_count: 0,
                      is_split_table: "0",
                      split_table_name: "",
                    },
                  ],
          });
        })
      );

      // Return processed data
      let data = {
        successful: 1,
        data: processedData,
      };
      return data;
    }
  },
};
