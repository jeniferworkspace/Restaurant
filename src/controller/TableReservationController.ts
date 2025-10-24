import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { tableReservation } from "../modules/TableReservationModule";
import { Common } from "../modules/CommonModel";
import { CommonSendMail } from "../modules/CommonSendMailModel";
import { WebSocketModule } from "../modules/WebSocketModel";
import config from "../config/config";
import path from "path";

/**
 * Table reservation
 */
class tableReservationController {
  /**
   * Insert book table details
   * @Params token,customer name, email, mobile, no of person, time, date, comment, business_id, outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static book_table = async (req: Request, res: Response) => {
    let params = req.body;
    let is_error = 0;
    let table_name: any, floor_name: any, area_name: any;
    const tblReservation = new tableReservation();
    if (
      params.is_pos == "1" &&
      (params.customer_id == 0 || params.customer_id == undefined)
    ) {
      tblReservation
        .insert_customer(params)
        .then((result: any) => {
          is_error = 0;
          params.customer_id = result.insertId;
        })
        .catch((error: any) => {
          is_error = 1;
          console.log(error);
          res.status(httpcodes["Internal Server Error"]).json({
            error: error.code,
            message: "Internal server error with customer insert",
          });
        });
    }

    if (is_error == 0) {
      await tblReservation
        .book_table(params)
        .then(async (result: any) => {
          if (
            params.table_id != 0 ||
            params.table_id != null ||
            params.table_id != undefined
          ) {
            await tblReservation
              .get_table(params.table_id)
              .then((table: any) => {
                if (table.length > 0) {
                  table_name = table[0].table_name;
                  floor_name = table[0].floor_name;
                  area_name = table[0].area_name;
                } else {
                  params.table_id = 0;
                }
              })
              .catch((error: any) => {
                console.log(error);
                res.status(httpcodes["Internal Server Error"]).json({
                  error: error.code,
                  message: "Internal server error",
                });
              });
          } else {
            params.table_id = 0;
          }
          let commonObj = new Common();
          let commonSendMail = new CommonSendMail();
          const email_template_path = path.join(
            __dirname,
            "..",
            "emailTemplate",
            "domainRegistration.hbs"
          );
          const [hours, minutes] = params.time.split(":");
          const period = Number(hours) >= 12 ? "PM" : "AM";
          const formattedHours = Number(hours) % 12 || 12;
          var email_template_params = {
            email:
              params.is_pos == "1" && params.status == "confirmed"
                ? params.email
                : res.locals.jwtPayload.email,
            table_book: "1",
            mail_from: params.is_pos == "1" ? "" : "website",
            date: new Date(params.date).toLocaleDateString("en-GB"),
            time: `${formattedHours}:${minutes} ${period}`,
            status:
              params.status == "confirmed"
                ? "Confirmed"
                : params.status == "tbl_book"
                ? "tbl_book"
                : "Cancelled",
            table_name: table_name,
            floor_name: floor_name,
            area_name: area_name,
            table_id: params.table_id,
            base_url: config.base_url,
            website_url_link:
              req.body.website_url_link == "" ||
              req.body.website_url_link == undefined
                ? config.base_url
                : req.body.website_url_link.endsWith("/")
                ? req.body.website_url_link.slice(0, -1)
                : req.body.website_url_link,
            restaurant_website_url:
              req.body.restaurant_website_url == "" ||
              req.body.restaurant_website_url == undefined
                ? config.base_url
                : req.body.restaurant_website_url.endsWith("/")
                ? req.body.restaurant_website_url.slice(0, -1)
                : req.body.restaurant_website_url,
            outlet_name: req.body.outlet_name,
            website_logo: req.body.website_logo,
            customer_name:
              params.is_pos == "1"
                ? ""
                : (params.first_name == undefined || params.first_name == ""
                    ? ""
                    : params.first_name) +
                  " " +
                  (params.last_name == undefined || params.last_name == ""
                    ? ""
                    : params.last_name),
          };
          const mailContent = commonObj.compileTemplate(
            email_template_path,
            email_template_params
          );
          // send mail
          var param = {
            email:
              params.is_pos == "1" && params.status == "confirmed"
                ? params.email
                : res.locals.jwtPayload.email,
            mail_subject:
              params.is_pos == "1"
                ? "Table Booking"
                : "Confirm Table Reservation",
            business_id: params.business_id, //params.is_pos == "1" ? params.business_id : 0,
            outlet_id: params.outlet_id, //params.is_pos == "1" ? params.outlet_id : 0,
            mailContent: mailContent,
          };
          commonSendMail.mailsend(param);
          if (params.is_pos != "1") {
            const socket = WebSocketModule.getInstance();
            socket.sendNotificationToOutlet(params.outlet_id, {
              title: "A new table booked.",
              body: `${params.first_name} ${
                params.last_name == undefined ? "" : params.last_name
              }`,
              type: "tableBooking",
            });
          }
          let success = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: success,
            data: result,
          });
        })
        .catch((error: any) => {
          console.log(error);
          res
            .status(httpcodes["Internal Server Error"])
            .json({ error: error.code, message: "Internal server error" });
        });
    }
  };
  /**
   * get book table details
   * @Params token, business_id, outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query;
    let tbl_id = 0;
    const tblReservation = new tableReservation();
    await tblReservation
      .get(params, tbl_id)
      .then(async (result: any) => {
        if (result.length > 0) {
          for (let i = 0; i <= result.length - 1; i++) {
            if (
              result[i].table_id == 0 ||
              result[i].table_id == undefined ||
              result[i].table_id == null
            ) {
              result[i]["tbl_reservation"] = [];
              if (i == result.length - 1) {
                let success = req.__("Success");
                res.status(httpcodes["Ok"]).json({
                  message: success,
                  data: result,
                });
              }
            } else {
              tbl_id = result[i].table_id;
              await tblReservation
                .get(params, tbl_id)
                .then((reserve_tbl: any) => {
                  result[i]["tbl_reservation"] = reserve_tbl;
                  if (i == result.length - 1) {
                    let success = req.__("Success");
                    res.status(httpcodes["Ok"]).json({
                      message: success,
                      data: result,
                    });
                  }
                })
                .catch((error: any) => {
                  console.log(error);
                  res.status(httpcodes["Internal Server Error"]).json({
                    error: error.code,
                    message: "Internal server error",
                  });
                });
            }
          }
        } else {
          let success = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: success,
            data: result,
          });
        }
      })
      .catch((error: any) => {
        console.log(error);
        res
          .status(httpcodes["Internal Server Error"])
          .json({ error: error.code, message: "Internal server error" });
      });
  };
  /**
   * get book table details
   * @Params token,customer name, email, mobile, no of person, time, date, comment, business_id, outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update_status = async (req: Request, res: Response) => {
    let params = req.body;
    let table_name: any, floor_name: any, area_name: any;
    const tblReservation = new tableReservation();
    if (
      params.table_id != 0 ||
      params.table_id != null ||
      params.table_id != undefined
    ) {
      await tblReservation
        .get_table(params.table_id)
        .then((table: any) => {
          if (table.length > 0) {
            table_name = table[0].table_name;
            floor_name = table[0].floor_name;
            area_name = table[0].area_name;
          } else {
            params.table_id = 0;
          }
        })
        .catch((error: any) => {
          console.log(error);
          res
            .status(httpcodes["Internal Server Error"])
            .json({ error: error.code, message: "Internal server error" });
        });
    } else {
      params.table_id = 0;
    }
    await tblReservation
      .update_status(params)
      .then((result: any) => {
        let commonObj = new Common();
        let commonSendMail = new CommonSendMail();
        const email_template_path = path.join(
          __dirname,
          "..",
          "emailTemplate",
          "domainRegistration.hbs"
        );
        const [hours, minutes] = params.time.split(":");
        const period = Number(hours) >= 12 ? "PM" : "AM";
        const formattedHours = Number(hours) % 12 || 12;
        var email_template_params = {
          table_book: "1",
          mail_from: "",
          is_pos: params.is_pos,
          date: new Date(params.date).toLocaleDateString("en-GB"),
          time: `${formattedHours}:${minutes} ${period}`,
          customer_name:
            params.first_name == undefined || params.first_name == ""
              ? params.first_name
              : "" + " " + params.last_name == undefined ||
                params.last_name == ""
              ? params.last_name
              : "",
          status: params.status == "cancelled" ? "Cancelled" : "Confirmed",
          table_name,
          floor_name,
          area_name,
          table_id: params.table_id,
          base_url: config.base_url,
          restaurant_website_url:
            req.body.restaurant_website_url == "" ||
            req.body.restaurant_website_url == undefined
              ? config.base_url
              : req.body.restaurant_website_url.endsWith("/")
              ? req.body.restaurant_website_url.slice(0, -1)
              : req.body.restaurant_website_url,
          outlet_name: req.body.outlet_name,
          website_logo: req.body.website_logo,
          website_url_link:
            req.body.website_url_link == "" ||
            req.body.website_url_link == undefined
              ? config.base_url
              : req.body.website_url_link.endsWith("/")
              ? req.body.website_url_link.slice(0, -1)
              : req.body.website_url_link,
        };
        const mailContent = commonObj.compileTemplate(
          email_template_path,
          email_template_params
        );
        var param = {
          email: params.email,
          business_id: params.business_id,
          outlet_id: params.outlet_id,
          mail_subject: "Table Booking",
          mailContent: mailContent,
        };
        commonSendMail.mailsend(param);
        let success = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: success,
          data: result,
        });
      })
      .catch((error: any) => {
        console.log(error);
        res
          .status(httpcodes["Internal Server Error"])
          .json({ error: error.code, message: "Internal server error" });
      });
  };
}

export default tableReservationController;
