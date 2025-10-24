import { getManager } from "typeorm";
import config from "../config/config";
import { Common } from "../modules/CommonModel";
import { CommonSendMail } from "../modules/CommonSendMailModel";
import fs from "fs";
var exceljs = require("exceljs");
const path = require("path");
var cron = require("node-cron");
var nodemailer = require("nodemailer");

/**
 * schedule cron for sending mail
 * @Params business mail
 * @returns Output: Prints the error messages if mail not send.
 * Prints success message
 * @Developer Jenifer.
 */
class NotificationController {
  static sendreport = async () => {
    console.log("send notifications");
    var notificationController = new NotificationController();
    notificationController.salereport();
    notificationController.monthlysalereport();
    notificationController.customerreport();
  };
  //schedule cron - daily sale report
  salereport = async () => {
    let dir = path.join(__dirname, "../", "../files/saleReport/");
    const entityManager = getManager();
    let commonObj = new Common();
    let commonSendMail = new CommonSendMail();
    var notificationController = new NotificationController();
    var ts,
      date_ob,
      date,
      month,
      year,
      hours,
      minutes,
      seconds,
      dateval,
      s_report_sql;
    var task = cron.schedule(
      // "* * * * *",
      "55 23 * * *",
      async () => {
        ts = Date.now();
        date_ob = new Date(ts);
        date = date_ob.getDate();
        month = date_ob.getMonth() + 1;
        year = date_ob.getFullYear();
        hours = date_ob.getHours();
        minutes = date_ob.getMinutes();
        seconds = date_ob.getSeconds();
        dateval =
          date +
          "" +
          month +
          "" +
          year +
          "" +
          hours +
          "" +
          minutes +
          "" +
          seconds;
        //get daily sales report
        s_report_sql =
          "select * from ps_m_settings where is_active=? and sales_report=?";
        var s_result = await entityManager.query(s_report_sql, ["1", "1"]);
        if (s_result.length > 0) {
          for (var k = 0; k < s_result.length; k++) {
            let workbook = new exceljs.Workbook(); //create workbook
            let worksheet = workbook.addWorksheet("SalesReport"); //create worksheet
            //create columns
            worksheet.columns = [
              { header: "Order Id", key: "order_id" },
              { header: "Order No", key: "order_no" },
              { header: "Date", key: "date" },
              { header: "Status", key: "status" },
              { header: "Total", key: "total" },
              { header: "Amount", key: "amount" },
              { header: "Tax", key: "tax" },
              { header: "Discount", key: "discount" },
              { header: "Pay type", key: "pay_type" },
              { header: "Biller Name", key: "biller_name" },
              { header: "Customer Name", key: "customer_name" },
              { header: "Mobile", key: "mobile" },
            ];
            let orderSql =
              "SELECT a.id as order_id,a.order_no as id,DATE_FORMAT(a.c_ts, '%d-%m-%Y') as date,a.other_payment,a.status,a.total,a.sub_total as amount,a.tax,a.discount,c.name as pay_type,concat(d.first_name,' ',d.last_name) as biller_name,b.first_name as customer_name,b.mobile from ps_m_order_hdr a  left join ps_m_customers b on a.customer_id= b.id left join ps_m_paytype c on c.id = a.p_type left join ps_m_users d on d.id = a.biller_id where a.is_active=? and a.business_id=? and a.outlet_id=? and DATE_FORMAT(a.c_ts, '%d-%m-%Y')= DATE_FORMAT(curdate(), '%d-%m-%Y')  order by a.id desc ";
            let order = await entityManager.query(orderSql, [
              "1",
              s_result[k].business_id,
              s_result[k].outlet_id,
            ]);
            if (order.length > 0) {
              var period_array1: any = [];
              for (let i = 0; i < order.length; i++) {
                var array: any = {};
                array["order_id"] = order[i].order_id;
                array["order_no"] = order[i].id;
                array["date"] = order[i].date;
                array["status"] = order[i].status;
                array["total"] = order[i].total;
                array["amount"] = order[i].amount;
                array["tax"] = order[i].tax;
                array["refund_type"] = order[i].refund_type;
                array["discount"] = order[i].discount;
                array["pay_type"] =
                  order[i].pay_type +
                  "" +
                  (order[i].other_payment != null
                    ? " - " + order[i].other_payment
                    : "");
                array["biller_name"] = order[i].biller_name;
                array["customer_name"] = order[i].customer_name;
                array["mobile"] = order[i].mobile;

                period_array1.push(array);
              }
              worksheet.addRows(period_array1);
              //add styles for excel
              notificationController.excelStyle(worksheet);
              var filename =
                s_result[k].business_id +
                "-" +
                s_result[k].outlet_id +
                "-" +
                dateval;
              //write the json result in xl format(save xl file)
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
                workbook.xlsx.writeFile(dir + filename + ".xlsx");
              } else {
                workbook.xlsx.writeFile(dir + filename + ".xlsx");
              }
              var sql =
                "select * from ps_m_users where business_id= ? and is_active=? and is_business_admin= ?";
              var email = await entityManager.query(sql, [
                s_result[k].business_id,
                "1",
                "1",
              ]);
              //mail options
              let mailContent = "";
              var params = {
                email: email[0].email,
                filepath: path.join(dir, filename + ".xlsx"),
                mail_to: "pos_customer",
                filename: "Daily Sales Report.xls",
                mail_subject:
                  "Daily Sales Report" +
                  "(" +
                  s_result[k].outlet_id +
                  "-" +
                  date +
                  "-" +
                  month +
                  "-" +
                  year +
                  ")",
                mailContent: mailContent,
              };
              commonSendMail.mailsend(params);
            } else {
              console.log(
                "Today sale report empty -" +
                  s_result[k].business_id +
                  " -" +
                  s_result[k].outlet_id
              );
            }
          }
        }
      },
      {
        scheduled: false,
      }
    );
    task.start();
    console.log("CORN TAB -sale report");
  };
  //schedule cron - monthly customer report
  customerreport = async () => {
    let dir = path.join(__dirname, "../", "../files/customerReport/");
    const entityManager = getManager();
    let commonObj = new Common();
    let commonSendMail = new CommonSendMail();
    var notificationController = new NotificationController();
    var ts,
      date_ob,
      date,
      month,
      year,
      hours,
      minutes,
      seconds,
      dateval,
      m_cus_sql;
    var task = cron.schedule(
      // "* * * * *",
      "59 23 28-31 * *",
      async () => {
        ts = Date.now();
        date_ob = new Date(ts);
        date = date_ob.getDate();
        month = date_ob.getMonth() + 1;
        year = date_ob.getFullYear();
        hours = date_ob.getHours();
        minutes = date_ob.getMinutes();
        seconds = date_ob.getSeconds();
        dateval =
          date +
          "" +
          month +
          "" +
          year +
          "" +
          hours +
          "" +
          minutes +
          "" +
          seconds;
        //get customer enabled records
        m_cus_sql =
          "select * from ps_m_settings where is_active=? and monthly_customer_data=?";
        var m_cus_result = await entityManager.query(m_cus_sql, ["1", "1"]);
        if (m_cus_result.length > 0) {
          for (var k = 0; k < m_cus_result.length; k++) {
            let workbook = new exceljs.Workbook(); //create workbook
            let worksheet = workbook.addWorksheet("CustomerReport"); //create worksheet
            //create columns
            worksheet.columns = [
              { header: "Customer Id", key: "customer_id" },
              { header: "First Name", key: "first_name" },
              { header: "Last Name", key: "last_name" },
              { header: "Email", key: "email" },
              { header: "Mobile", key: "mobile" },
              { header: "DOB", key: "dob" },
              { header: "Address1", key: "address1" },
              { header: "Address2", key: "address2" },
              { header: "Anniversaary", key: "anniversaary" },
              { header: "Is favorite", key: "is_favorite" },
              { header: "Do not disturb", key: "do_not_disturb" },
              { header: "Tax No", key: "tax_no" },
              { header: "Zipcode", key: "zipcode" },
              { header: "Area", key: "area" },
              { header: "Loyalty Pints", key: "loyalty_points" },
            ];
            //get customer list
            var customersql =
              "select * from ps_m_customers where is_active =? and business_id=? and outlet_id=? and MONTH(c_ts)=MONTH(now()) and YEAR(c_ts)=YEAR(now())";
            var customers = await entityManager.query(customersql, [
              "1",
              m_cus_result[k].business_id,
              m_cus_result[k].outlet_id,
            ]);
            if (customers.length > 0) {
              for (let i = 0; i < customers.length; i++) {
                var period_array1: any = [];
                var array: any = {};
                array["customer_id"] = customers[i].id;
                array["first_name"] = customers[i].first_name;
                array["last_name"] = customers[i].last_name;
                array["email"] = customers[i].email;
                array["mobile"] = customers[i].mobile;
                array["dob"] = customers[i].dob;
                array["address1"] = customers[i].address1;
                array["address2"] = customers[i].address2;
                array["anniversaary"] = customers[i].anniversaary;
                array["is_favorite"] = customers[i].is_favorite;
                array["do_not_disturb"] = customers[i].do_not_disturb;
                array["tax_no"] = customers[i].tax_no;
                array["zipcode"] = customers[i].zipcode;
                array["area"] = customers[i].area;
                array["loyalty_points"] = customers[i].loyalty_points;
                period_array1.push(array);
              }
              worksheet.addRows(period_array1);
              //add styles for excel
              notificationController.excelStyle(worksheet);

              var filename =
                m_cus_result[k].business_id +
                "-" +
                m_cus_result[k].outlet_id +
                "-" +
                dateval;
              //write the json result in xl format(save xl file)
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
                workbook.xlsx.writeFile(dir + filename + ".xlsx");
              } else {
                workbook.xlsx.writeFile(dir + filename + ".xlsx");
              }
              var sql =
                "select * from ps_m_users where business_id= ? and is_active=? and is_business_admin= ?";
              var email = await entityManager.query(sql, [
                m_cus_result[k].business_id,
                "1",
                "1",
              ]);
              //mail options
              let mailContent = "";
              var params = {
                email: email[0].email,
                filepath: path.join(dir, filename + ".xlsx"),
                mail_to: "pos_customer",
                filename: "Monthly Customer Data.xls",
                mail_subject:
                  "Monthly Customer Data" +
                  "(" +
                  m_cus_result[k].outlet_id +
                  "-" +
                  date +
                  "-" +
                  month +
                  "-" +
                  year +
                  ")",
                mailContent: mailContent,
              };
              commonSendMail.mailsend(params);
            } else {
              console.log(
                "current month customer data empty -" +
                  m_cus_result[k].business_id +
                  " -" +
                  m_cus_result[k].outlet_id
              );
            }
          }
        }
      },
      {
        scheduled: false,
      }
    );
    task.start();
    console.log("CORN TAB-customer report");
  };
  //schedule cron - monthly annual sale report
  monthlysalereport = async () => {
    let dir = path.join(__dirname, "../", "../files/MonthlysaleReport/");
    const entityManager = getManager();
    let commonObj = new Common();
    let commonSendMail = new CommonSendMail();
    var notificationController = new NotificationController();
    var ts,
      date_ob,
      date,
      month,
      year,
      hours,
      minutes,
      seconds,
      dateval,
      m_s_report_sql;
    var task = cron.schedule(
      // "* * * * *",
      "0 0 1 * *",
      async () => {
        ts = Date.now();
        date_ob = new Date(ts);
        date = date_ob.getDate();
        month = date_ob.getMonth() + 1;
        year = date_ob.getFullYear();
        hours = date_ob.getHours();
        minutes = date_ob.getMinutes();
        seconds = date_ob.getSeconds();
        dateval =
          date +
          "" +
          month +
          "" +
          year +
          "" +
          hours +
          "" +
          minutes +
          "" +
          seconds;
        //get enabled monthly sale report records
        m_s_report_sql =
          "select * from ps_m_settings where is_active=? and m_yly_sales_report=?";
        var m_sale_report = await entityManager.query(m_s_report_sql, [
          "1",
          "1",
        ]);
        if (m_sale_report.length > 0) {
          for (var k = 0; k < m_sale_report.length; k++) {
            let workbook = new exceljs.Workbook(); //create workbook
            let worksheet = workbook.addWorksheet("MSalesReport"); //create worksheet
            // create columns
            worksheet.columns = [
              { header: "Order Id", key: "order_id" },
              { header: "Order No", key: "order_no" },
              { header: "Date", key: "date" },
              { header: "Status", key: "status" },
              { header: "Total", key: "total" },
              { header: "Amount", key: "amount" },
              { header: "Tax", key: "tax" },
              { header: "Discount", key: "discount" },
              { header: "Pay Type", key: "pay_type" },
              { header: "Biller Name", key: "biller_name" },
              { header: "Customer Name", key: "customer_name" },
              { header: "Mobile", key: "mobile" },
            ];
            //get sale report
            let orderSql =
              "SELECT a.id as order_id,a.order_no as id,DATE_FORMAT(a.c_ts, '%d-%m-%Y') as date,a.status,a.total,a.sub_total as amount,a.tax,a.discount,b.name as pay_type,a.other_payment,concat(d.first_name,' ',d.last_name) as biller_name,d.first_name as customer_name, d.mobile  FROM ps_m_order_hdr a join ps_m_paytype b on a.p_type = b.id join ps_m_users c on a.biller_id = c.id join ps_m_customers d on a.customer_id = d.id where a.is_active=? and a.business_id=? and a.outlet_id=? and YEAR(a.c_ts)=YEAR(now())";
            var order = await entityManager.query(orderSql, [
              "1",
              m_sale_report[k].business_id,
              m_sale_report[k].outlet_id,
            ]);
            if (order.length > 0) {
              var period_array1: any = [];
              for (let i = 0; i < order.length; i++) {
                var array: any = {};
                array["order_id"] = order[i].order_id;
                array["order_no"] = order[i].id;
                array["date"] = order[i].date;
                array["status"] = order[i].status;
                array["total"] = order[i].total;
                array["amount"] = order[i].amount;
                array["tax"] = order[i].tax;
                array["refund_type"] = order[i].refund_type;
                array["discount"] = order[i].discount;
                array["pay_type"] =
                  order[i].pay_type +
                  "" +
                  (order[i].other_payment != null
                    ? " - " + order[i].other_payment
                    : "");
                array["biller_name"] = order[i].biller_name;
                array["customer_name"] = order[i].customer_name;
                array["mobile"] = order[i].mobile;
                period_array1.push(array);
              }
              worksheet.addRows(period_array1);
              //add style for excel
              notificationController.excelStyle(worksheet);
              var filename =
                m_sale_report[k].business_id +
                "-" +
                m_sale_report[k].outlet_id +
                "-" +
                dateval;
              //write the json result in xl format(save xl file)
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
                workbook.xlsx.writeFile(dir + filename + ".xlsx");
              } else {
                workbook.xlsx.writeFile(dir + filename + ".xlsx");
              }
              var sql =
                "select * from ps_m_users where business_id= ? and is_active=? and is_business_admin= ?";
              var email = await entityManager.query(sql, [
                m_sale_report[k].business_id,
                "1",
                "1",
              ]);
              //mail options
              let mailContent = "";
              var params = {
                email: email[0].email,
                filepath: path.join(dir, filename + ".xlsx"),
                mail_to: "pos_customer",
                filename: "Monthly Annual sale Report.xls",
                mail_subject:
                  "Monthly Annual sale Report" +
                  "(" +
                  m_sale_report[k].outlet_id +
                  "-" +
                  date +
                  "-" +
                  month +
                  "-" +
                  year +
                  ")",
                mailContent: mailContent,
              };
              commonSendMail.mailsend(params);
            } else {
              console.log(
                "today sale report empty for " +
                  m_sale_report[k].business_id +
                  " -" +
                  m_sale_report[k].outlet_id
              );
            }
          }
        }
      },
      {
        scheduled: false,
      }
    );
    task.start();
    console.log("CORN TAB-monthly sale report");
  };
  //mail send
  sendmail = async (param: any, dir: any, filename: any, report: any) => {
    const entityManager = getManager();
    let mail_subject =
      report == "SalesReport"
        ? "Daily Sales Report" +
          "(" +
          param.outlet_id +
          "-" +
          param.date_val +
          ")"
        : report == "MSalesReport"
        ? "Monthly Annual sale Report" +
          "(" +
          param.outlet_id +
          "-" +
          param.date_val +
          ")"
        : report == "CustomerReport"
        ? "Monthly Customer Data" +
          "(" +
          param.outlet_id +
          "-" +
          param.date_val +
          ")"
        : "";
    try {
      var transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: config.user,
          pass: config.pass,
        },
      });
      var file_path = path.join(dir, filename + ".xlsx");
      var sql =
        "select * from ps_m_users where business_id= ? and is_active=? and is_business_admin= ?";
      param.email = await entityManager.query(sql, [
        param.business_id,
        "1",
        "1",
      ]);
      var mailContent = "";
      var mailOptions = {
        from: "POS Team" + " <POS Team>",
        to: param.email,
        subject: mail_subject,
        html: mailContent,
        attachments: [
          {
            filename:
              report == "SalesReport"
                ? "Daily Sales Report.xls"
                : report == "MSalesReport"
                ? "Monthly Annual sale Report.xls"
                : report == "CustomerReport"
                ? "Monthly Customer Data.xls"
                : "",
            path: file_path,
          },
        ],
      };
      transporter.sendMail(mailOptions, function (error: any, info: any) {
        if (error) {
          console.log(error);
        } else {
          console.log("Email sent: " + info.response);
          console.log(file_path);
          fs.unlinkSync(file_path);
        }
      });
    } catch (err) {
      console.log(err);
    }
  };
  //add style
  excelStyle(worksheet: any) {
    // force the columns to be at least as long as their header row.
    worksheet.columns.forEach((column: any) => {
      column.width = column.header.length < 12 ? 12 : column.header.length;
    });
    // Make the header bold.
    worksheet.getRow(1).font = { bold: true };
    // Create a freeze pane, which means we'll always see the header as we scroll around.
    worksheet.views = [
      { state: "frozen", xSplit: 0, ySplit: 1, activeCell: "B2" },
    ];
  }
}
export default NotificationController;
