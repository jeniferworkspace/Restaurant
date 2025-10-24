import { Server } from "socket.io";
import { getManager } from "typeorm";

export class WebSocketModule {
  private static instance: WebSocketModule;
  public io!: Server;

  constructor() {}

  public static getInstance(): WebSocketModule {
    if (!WebSocketModule.instance) {
      WebSocketModule.instance = new WebSocketModule();
    }
    return WebSocketModule.instance;
  }

  setupWebSocket = (server: any) => {
    this.io = new Server(server);
    // console.log("Socket.IO server initialized");

    this.io.on("connection", async (socket: any) => {
      const quey_data = JSON.parse(socket.handshake.query.data);
      // console.log("New client connected:", socket.id);
      let data = {
        terminal_id: quey_data.terminal_id,
        outlet_id: quey_data.outlet_id,
        business_id: quey_data.business_id,
      };
      quey_data != undefined &&
      data.outlet_id != undefined &&
      data.business_id != undefined
        ? await saveSocketIdInDatabase(data, socket.id)
        : console.log(
            "Socket id could not store...business_id,outlet_id is empty"
          );
      socket.on("disconnect", async () => {
        // console.log("Client disconnected:", socket.id);
        await removeSocketIdFromDatabase(socket.id);
      });
    });

    return this.io;
  };

  async sendNotificationToOutlet(outletId: any, message: any) {
    if (!this.io) {
      throw new Error("Socket.IO server is not initialized");
    }
    const userSockets = await getSocketIdsByOutletId(outletId);
    // Iterate over the connected sockets
    userSockets.forEach(async (socketData: any) => {
      const socket = this.io.sockets.sockets.get(socketData.socket_id);
      if (socket) {
        const entityManager = getManager();
        if (message.type == "kot") {
          socket.emit("kot_display", message);
        } else if (message.type == "kot_status_change") {
          socket.emit("kot_order_status", message);
        } else if (message.type == "track_order") {
          socket.emit("track_order", message);
        } else if (message.type == "settings_update") {
          socket.emit("settings_update", message);
        } else if (message.type == "deliveroo_status") {
          socket.emit("deliveroo_status", message);
        } else if (message.type == "qr_cus_order") {
          socket.emit("qr_cus_order", message);
        } else if (message.type == "qr_cus_order_status") {
          socket.emit("qr_cus_order_status", message);
        } else if (message.type == "bill_no") {
          socket.emit("bill_no", message);
        } else if (message.type == "dojo_status_update") {
          socket.emit("dojo_status_update", message);
        } else if (message.type == "dine_in") {
          let sql = `SELECT 
                        tc.id,
                        tc.area,
                        cta.floor,
                        table_name,
                        is_ac,
                        seating_capacity,
                        waiter_name,
                        status,
                        order_id,
                        tc.main_tbl_id
                    FROM
                        ps_m_table_configuration tc
                    LEFT JOIN 
                        ps_m_table_config_area cta ON cta.id = tc.area
                    LEFT JOIN 
                        ps_m_table_config_floor tcf ON tcf.id = cta.floor
                    WHERE 
                        tc.id in (${message.table_id})
                    ORDER BY 
                        tc.id DESC`;
          let data = await entityManager.query(sql, []);
          message = {
            ...message,
            area: data.length > 0 ? data[0].area : 0,
            floor: data.length > 0 ? data[0].floor : 0,
          };
          socket.emit("dine_in", message);
        } else if (message.type == "order_update") {
          /* if (
            message.additional_pay_type == "stripe" ||
            (message.order_from == "1" && message.additional_pay_type == "dojo")
          ) { */
          const isDojo = message.body === "Dojo payment completed";
          const isStripe = message.additional_pay_type === "stripe";

          if (isDojo && message.amount <= 0) {
            socket.emit("dojo_payment_success", message);
          } else {
            let sql = "";

            if (isDojo && message.amount > 0) {
              sql =
                "UPDATE ps_m_order_hdr SET status = 'Settled', additional_payment_due = 0.00 WHERE id = ?";
            } else if (isStripe) {
              sql =
                "UPDATE ps_m_order_hdr SET additional_payment_due = 0.00 WHERE id = ?";
            }

            if (sql && sql !== "") {
              await entityManager.query(sql, [message.id]);
            }
            if (isDojo && message.amount > 0) {
              socket.emit("order_update", message);
            }
            if (isStripe) {
              socket.emit("order_update", message);
            }
          }
          /* } else {
            socket.emit("dojo_payment_success", message);
          } */
        } else {
          socket.emit("message", message);
        }
      } else {
        // await removeSocketIdFromDatabase(socketData.socket_id);
        console.log(
          `Socket with ID ${socketData.socket_id} not found or is disconnected.`
        );
      }
    });
  }
}

const saveSocketIdInDatabase = async (data: any, socketId: any) => {
  const entityManager = getManager();
  let args = {
    socket_id: socketId,
    terminal_id: data.terminal_id,
    business_id: data.business_id,
    outlet_id: data.outlet_id,
  };
  let sql = "insert into ps_m_user_socket set ? ";
  entityManager.query(sql, [args]);
};

const removeSocketIdFromDatabase = async (socketId: string) => {
  const entityManager = getManager();
  let sql = "delete from ps_m_user_socket where socket_id=? ";
  entityManager.query(sql, [socketId]);
};

const getSocketIdsByOutletId = async (outletId: string) => {
  const entityManager = getManager();
  let sql = "select * from ps_m_user_socket where outlet_id=? ";
  return await entityManager.query(sql, [outletId]);
};

const getTableData = async (table_id: string) => {
  const entityManager = getManager();
  let sql =
    "select * from ps_m_table_configuration where id in (" + table_id + ") ";
  return await entityManager.query(sql, []);
};
