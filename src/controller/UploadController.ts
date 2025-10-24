import { getManager } from "typeorm";
import { httpcodes } from "../config/httpcodes";
import { Common } from "../modules/CommonModel";
import { FileUpload } from "../modules/UploadModule";
const path = require("path");
const readXlsxFile = require("read-excel-file/node");
var exceljs = require("exceljs");
let messageObj: any;
/**
 * UploadController
 */
class UploadController {
  /**
   * upload product details (insert product details from xls file to database)
   * @Params token,business_id,outlet_id,xls file
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static upload = async (req: any, res: any) => {
    const business_id = res.locals.jwtPayload.business_id;
    const outlet_id = res.locals.jwtPayload.outlet_id;

    try {
      if (!req.file) {
        messageObj = req.__("Bad Request");
        return res.status(httpcodes["Bad Request"]).send({
          code: messageObj.code,
          message: messageObj.message,
          description: "Please upload an excel file!",
        });
      } else {
        let upload = new FileUpload();
        const filepath = path.join(
          __dirname,
          "../uploads/" + req.file.filename
        );
        const rows = await readXlsxFile(filepath);
        // Skip header
        rows.shift();
        let error_items: any = [];
        for (let i = 0; i < rows.length; i++) {
          const prod_hdr = {
            id: rows[i][0],
            prod_name: rows[i][1].replace(/'/g, "\\'"),
            price: rows[i][2],
            available_qty: 0,
            min_qty: 0,
            cat_id: rows[i][3],
            sub_cat_id: rows[i][4],
            main_cat_id: rows[i][5],
            is_favorite: rows[i][6],
            disc_type_id: rows[i][7],
            disc_amount: rows[i][8],
            is_enable: rows[i][9],
            is_age_restricted: rows[i][10],
            type: rows[i][11],
            spl_notes: (rows[i][12] == null || rows[i][12] == ""
              ? ""
              : rows[i][12]
            ).replace(/'/g, "\\'"),
            product_order_no:
              rows[i][13] == null || rows[i][13] == "" ? 0 : rows[i][13],
            business_id: business_id,
            outlet_id: outlet_id,
            variation_list: rows[i][14],
            is_enable_online: rows[i][15],
            /*  enable_metric_mass: rows[i][16],
            unit: rows[i][17],
            unit_value: rows[i][18], */
          };
          let cat_name =
            prod_hdr.sub_cat_id == "" || prod_hdr.sub_cat_id == null
              ? prod_hdr.cat_id.trim().replace(/'/g, "\\'")
              : prod_hdr.sub_cat_id.trim().replace(/'/g, "\\'");
          await (!prod_hdr.id
            ? upload.insert_product(prod_hdr)
            : upload.update_product(prod_hdr)
          )
            .then((result) => {
              if (i === rows.length - 1) {
                if (error_items.length > 0) {
                  messageObj = req.__("Internal Server Error");
                  return res.status(httpcodes["Internal Server Error"]).json({
                    code: messageObj.code,
                    message: "Something went wrong",
                    description:
                      "Some items are not uploaded...please check your data",
                    product_names: error_items
                      .map((item: any) => item.replace(/"/g, ""))
                      .join(",")
                      .split(","),
                  });
                } else {
                  messageObj = req.__("Success");
                  return res.status(httpcodes["Ok"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: "File Uploaded sucessfully",
                    },
                  });
                }
              }
            })
            .catch((error: any) => {
              console.log(error);
              error_items.push(prod_hdr.prod_name);
              if (i === rows.length - 1) {
                messageObj = req.__("Internal Server Error");
                return res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: "Something went wrong",
                    description: `Some items are not uploaded...please check your data`,
                    product_names: error_items
                      .map((item: any) => item.replace(/"/g, ""))
                      .join(",")
                      .split(","),
                  },
                });
              }
            });
        }
      }
    } catch (error) {
      let e: any = error;
      console.log(error);
      messageObj = req.__("Internal Server Error");
      return res.status(httpcodes["Internal Server Error"]).send({
        code: e.code,
        message: "Could not upload the file",
        description: "Could not upload the file: " + req.file.originalname,
      });
    }
  };
  /**
   * download product details (get product details from database and save to xls file)
   * @Params token,business_id,outlet_id,xls file
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static download = async (req: any, res: any) => {
    let upload = new FileUpload();
    var business_id = req.query.business_id;
    var outlet_id = req.query.outlet_id;
    try {
      const workbook = new exceljs.Workbook(); // Creating workbook
      const worksheet = workbook.addWorksheet("Products"); // Creating product worksheet
      const catworksheet = workbook.addWorksheet("Category"); // Creating Category worksheet

      // category WorkSheet Header
      catworksheet.columns = [
        { header: "Main Category", key: "main_category", width: 20 },
        { header: "Sub Category", key: "sub_category_list", width: 150 },
      ];

      // product WorkSheet Header
      worksheet.columns = [
        { header: "Id", key: "id", width: 10, hidden: false, readonly: true },
        { header: "Product Name *", key: "prod_name", width: 20 },
        { header: "Price *", key: "price", width: 15 },
        { header: "Category *", key: "cat_name", width: 20 },
        { header: "Sub Category *", key: "sub_cat_name", width: 20 },
        { header: "Main Category *", key: "main_cat_name", width: 20 },
        { header: "Is Favorite", key: "is_favorite", width: 10 },
        { header: "Discount Type", key: "disc_type_id", width: 10 },
        { header: "Discount Value", key: "disc_amount", width: 10 },
        { header: "POS Enable", key: "is_enable", width: 6 },
        { header: "Age Restricted", key: "is_age_restricted", width: 6 },
        { header: "Type", key: "type", width: 6 },
        { header: "Special Notes", key: "spl_notes", width: 6 },
        { header: "Product Order Number", key: "product_order_no", width: 6 },
        { header: "Variation List", key: "variation_list", width: 6 },
        { header: "Online Enable", key: "is_enable_online", width: 6 },
        /*   { header: "Enable Metric Mass", key: "enable_metric_mass", width: 6 },
        { header: "Unit", key: "unit", width: 6 },
        { header: "Unit Value", key: "unit_value", width: 6 }, */
      ];

      // Select category

      let params = {
        business_id: business_id,
        outlet_id: outlet_id,
      };
      upload
        .download_product(params)
        .then(async (product_result: any) => {
          if (product_result == 0) {
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              description: "Query Error",
              code: messageObj.code,
              message: messageObj.message,
            });
          } else {
            let product = product_result.product;
            const product_array = product.map((prod: any) => ({
              id: prod.id,
              cat_name: prod.cat_name,
              sub_cat_name:
                prod.sub_cat_name == null || prod.sub_cat_name == ""
                  ? ""
                  : prod.sub_cat_name,
              main_cat_name: prod.main_cat_name,
              prod_name: prod.prod_name,
              price: prod.price,
              is_favorite: prod.is_favorite,
              disc_type_id: prod.disc_name,
              disc_amount: prod.disc_amount,
              is_enable: prod.is_enable,
              is_age_restricted: prod.is_age_restricted,
              type: prod.type,
              product_order_no: prod.product_order_no,
              addon: prod.addon,
              variation_list: prod.variation_list,
              is_enable_online: prod.is_enable_online,
              /*  enable_metric_mass: prod.enable_metric_mass,
              unit: prod.unit,
              unit_value: prod.unit_value, */
              spl_notes:
                prod.spl_notes == null || prod.spl_notes == ""
                  ? ""
                  : prod.spl_notes,
            }));
            let result = product_result.categories;
            const category = result.map((cat: any) => ({
              main_category: cat.main_category,
              sub_category_list: cat.sub_category_list,
            }));

            worksheet.addRows(product_array);
            catworksheet.addRows(category);

            let discountResult: any = product_result.discount;
            const discountList = discountResult.map(
              (discount: any) => discount.disc_name
            );
            const discountDropdown = '"' + discountList.toString() + '"';
            //list items by courses category
            let mainCategoryResult: any = product_result.mainCategory;
            const mainCategoryList = mainCategoryResult.map(
              (main_cat_item: any) => main_cat_item.name
            );
            const mainCatDropdown = '"' + mainCategoryList.toString() + '"';

            for (let i = 1; i < product.length + 100; i++) {
              worksheet.getCell(`F${i}`).dataValidation = {
                type: "list",
                showErrorMessage: true,
                errorStyle: "error",
                errorTitle: "Invalid Value",
                error: "Choose Value From Dropdown",
                allowBlank: 0,
                formulae: [mainCatDropdown],
                showInputMessage: true,
                promptTitle: "DropDown",
                prompt: "Select value from type dropdown",
              };
              worksheet.getCell(`H${i}`).dataValidation = {
                type: "list",
                showErrorMessage: true,
                errorStyle: "error",
                errorTitle: "Invalid Value",
                error: "Choose Value From Dropdown",
                allowBlank: 0,
                formulae: [discountDropdown],
                showInputMessage: true,
                promptTitle: "DropDown",
                prompt: "Select value from type dropdown",
              };
              worksheet.getCell(`L${i}`).dataValidation = {
                type: "list",
                showErrorMessage: true,
                errorStyle: "error",
                errorTitle: "Invalid Value",
                error: "Choose Value From Dropdown",
                allowBlank: 0,
                formulae: ['"Veg,Non-Veg,Beverages,Alcohol"'],
                showInputMessage: true,
                promptTitle: "DropDown",
                prompt: "Select value from type dropdown",
              };
            }

            res.setHeader(
              "Content-Type",
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            );
            res.setHeader(
              "Content-Disposition",
              "attachment; filename=menu_items.xlsx"
            );
            await workbook.xlsx.write(res);
            res.status(200).end();
          }
        })
        .catch((error: any) => {
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            description: error,
            message: messageObj.message,
            code: messageObj.code,
          });
        });
    } catch (error) {
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        description: "Could not download the file: " + error,
        message: messageObj.message,
        code: messageObj.code,
      });
    }
  };
  /**
   * download Sales summary report in excel format
   * @Params token,business_id,outlet_id,start_date,end_date
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static download_invoice_excel = async (req: any, res: any) => {
    let upload = new FileUpload();
    var business_id = req.query.business_id;
    var outlet_id = req.query.outlet_id;
    let date = req.query.date;
    // Format the start and end dates
    try {
      let params = {
        business_id: business_id,
        outlet_id: outlet_id,
        start_date: req.query.startDate,
        end_date: req.query.endDate,
      };
      upload
        .download_orders(params)
        .then(async (order_result: any) => {
          if (order_result == 0) {
            order_result.length == 0
              ? res.status(httpcodes["Internal Server Error"]).json({
                  error: "Empty data",
                  message: "Empty Records",
                })
              : res.status(httpcodes["Internal Server Error"]).json({
                  error: "Query Error",
                  message: "Internal Server Error",
                });
          } else {
            let result = order_result;
            const workbook = new exceljs.Workbook(); // Creating workbook
            const invoiceworksheet = workbook.addWorksheet("Invoice Summary", {
              pageSetup: { paperSize: 9, orientation: "landscape" },
            });
            invoiceworksheet.columns = [
              { header: "Order Id", key: "order_id", width: 20 },
              { header: "Date", key: "date", width: 20 },
              { header: "Pay Type", key: "pay_type", width: 20 },
              { header: "Status", key: "status", width: 20 },
              { header: "Biller Name", key: "biller_name", width: 20 },
              { header: "Mobile", key: "mobile", width: 20 },
              { header: "Customer Name", key: "customer_name", width: 20 },
              { header: "Amount", key: "amount", width: 20 },
              { header: "Tax", key: "tax", width: 20 },
              {
                header: "Service Charge",
                key: "service_charge_amt",
                width: 20,
              },
              { header: "Discount", key: "discount", width: 20 },
              { header: "Manager Discount", key: "mgnt_disc_amt", width: 20 },
              { header: "Tip Amount", key: "tip_amount", width: 20 },
              { header: "Total", key: "total", width: 20 },
            ];

            invoiceworksheet.getRow(1).eachCell((cell: any) => {
              cell.font = { bold: true };
              cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "578d8f" },
              };
              cell.border = {
                top: { style: "thin", color: { argb: "000000" } },
                left: { style: "thin", color: { argb: "000000" } },
                bottom: { style: "thin", color: { argb: "000000" } },
                right: { style: "thin", color: { argb: "000000" } },
              };
            });
            result.forEach((order: any) => {
              let order_hdr = {
                order_id: order.order_id,
                date: order.date,
                pay_type: order.pay_type == null ? "" : order.pay_type,
                status: order.status,
                biller_name: order.biller_name,
                mobile: order.mobile == null ? "" : order.mobile,
                customer_name:
                  order.customer_name == null ? "" : order.customer_name,
                amount: order.amount,
                discount: order.discount,
                service_charge_amt: order.service_charge_amt,
                tax: order.tax,
                mgnt_disc_amt: order.mgnt_disc_amt,
                tip_amount: order.tip_amount,
                total: order.total,
              };
              const orderhdrRow = invoiceworksheet.addRow(order_hdr);

              // Highlight the row for order item
              orderhdrRow.eachCell((cell: any) => {
                cell.fill = {
                  type: "pattern",
                  pattern: "solid",
                  fgColor: { argb: "c0eef0" },
                };
                cell.border = {
                  top: { style: "thin", color: { argb: "000000" } },
                  left: { style: "thin", color: { argb: "000000" } },
                  bottom: { style: "thin", color: { argb: "000000" } },
                  right: { style: "thin", color: { argb: "000000" } },
                };
              });
            });
            // Set the bottom border of the last row
            const totalRows = invoiceworksheet.rowCount;
            const lastRow = invoiceworksheet.getRow(totalRows);
            lastRow.eachCell({ includeEmpty: true }, (cell: any) => {
              cell.border = {
                bottom: { style: "thin", color: { argb: "000000" } },
              };
            });
            // Set the right border of the last column (column K)
            for (let i = 1; i <= totalRows; i++) {
              const cell = invoiceworksheet.getCell(i, 11); // Column K is the 11th column
              cell.border = {
                ...cell.border,
                right: { style: "thin", color: { argb: "000000" } },
              };
            }
            res.setHeader(
              "Content-Type",
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            );
            res.setHeader(
              "Content-Disposition",
              "attachment; filename=order_summary.xlsx"
            );
            await workbook.xlsx.write(res);
            res.status(200).end();
          }
        })
        .catch((error: any) => {
          console.log(error);
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            description: error,
            code: messageObj.code,
            message: messageObj.message,
          });
        });
    } catch (error) {
      console.log(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          description: "Could not download the file: " + error,
          code: messageObj.code,
          message: messageObj.message,
        },
      });
    }
  };
  /**
   * download Sales summary report in PDF format
   * @Params token,business_id,outlet_id,start_date,end_date
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static download_invoice_pdf = async (req: any, res: any) => {
    const PDFDocument = require("pdfkit-table");
    const doc = new PDFDocument();
    let upload = new FileUpload();
    try {
      const business_id = req.query.business_id;
      const outlet_id = req.query.outlet_id;
      let start_date = req.query.startDate;
      let end_date = req.query.endDate;

      // Function to format a date as "dd mmm yyyy"
      function formatDate(date: any) {
        let d = new Date(date);
        const day = d.getDate();
        const month = d.toLocaleString("default", { month: "short" });
        const year = d.getFullYear();
        return `${day} ${month} ${year}`;
      }

      // Format the start and end dates
      const formattedStartDate = formatDate(start_date);
      const formattedEndDate = formatDate(end_date);

      let params = {
        business_id: business_id,
        outlet_id: outlet_id,
        start_date,
        end_date,
      };
      upload
        .download_orders(params)
        .then(async (order_result: any) => {
          messageObj = req.__("Internal Server Error");
          if (order_result == 0) {
            order_result.length == 0
              ? res.status(httpcodes["Internal Server Error"]).json({
                  code: messageObj.code,
                  message: messageObj.message,
                  description: "Empty Records",
                })
              : res.status(httpcodes["Internal Server Error"]).json({
                  code: messageObj.code,
                  message: messageObj.message,
                  description: "Query Error",
                });
          } else {
            res.setHeader("Content-Type", "application/pdf");
            res.setHeader(
              "Content-Disposition",
              'attachment; filename="sales_summary.pdf"'
            );
            doc.pipe(res);

            let yPos = 50; // Initial vertical position
            let currentPage = 1;

            const order = order_result;
            const orderHeight = 100; // Example height for order details
            const itemHeight = 20; // Example height for each item in nested table
            // Check if there's enough space for the current order details and one item
            if (yPos + orderHeight + itemHeight > doc.page.height) {
              doc.addPage();
              yPos = 50; // Reset vertical position for the new page
              currentPage++;
            }
            doc
              .font("Helvetica-Bold")
              .fontSize(15)
              .fillColor("blue")
              .text("Sales Summary", { align: "left" }) // First text (align left)
              .moveUp() // Move the cursor up to write the second text
              .fillColor("gray")
              .font("Helvetica-Bold")
              .fontSize(10)
              .text(`${formattedStartDate} to ${formattedEndDate}`, {
                align: "right",
              })
              .fontSize(12) // Reset font size to default
              .fillColor("black")
              .moveDown(0.5); // Second text (align right)

            doc.moveDown(0.5); // Move down the cursor
            const mainTable = {
              headers: [
                { label: "Order ID", property: "order_id", width: 60 },
                { label: "Date", property: "date", width: 70 },
                { label: "Status", property: "status", width: 80 },
                { label: "Biller Name", property: "biller_name", width: 90 },
                { label: "Amount", property: "amount", width: 80 },
                { label: "Tax", property: "tax", width: 40 },
                {
                  label: "Service Charge",
                  property: "service_charge_amt",
                  width: 40,
                },
                { label: "Total", property: "total", width: 40 },
                // Add more headers as needed
              ],
              datas: order, // Wrap order in an array as it represents a single row
            };
            // Generate the main table
            doc.table(mainTable, {
              prepareHeader: () => doc.font("Helvetica-Bold").fontSize(8),
              prepareRow: (
                row: any,
                indexColumn: any,
                indexRow: any,
                rectRow: any
              ) => {
                doc.font("Helvetica").fontSize(8);
                indexColumn === 0 &&
                  doc.addBackground(
                    rectRow,
                    indexRow % 2 ? "blue" : "green",
                    0.1
                  );
              },
            });

            // Move down for separation
            yPos += orderHeight;
            doc.end();
          }
        })
        .catch((error: any) => {
          console.log(error);
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              description: error,
              code: messageObj.code,
              message: messageObj.message,
            },
          });
        });
    } catch (error) {
      messageObj = req.__("Internal Server Error");
      console.error("Error generating PDF:", error);
      res.status(httpcodes["Internal Server Error"]).send({
        description: error,
        code: messageObj.code,
        message: messageObj.message,
      });
    }
  };
  /**
   * Upload category details (insert category details from xls to database)
   * @Params token,business_id,outlet_id,xls file
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   * @implements 
    ->The Excel sheet must contain columns named 'Main Category' and 'Sub Category'. The 'Main Category' column must have values.
    ->The upload process should check for duplicate categories when uploading the same category file.
    ->New categories with different names from the sheet should still be inserted into the database
    ->subcategories associated with the new categories should not be inserted when uploading the same category file.
   */
  static category_upload = async (req: any, res: any) => {
    const entityManager = getManager();
    var business_id = req.query.business_id;
    var outlet_id = req.query.outlet_id;
    const maxRetryAttempts = 3; // Define maximum number of retry attempts
    async function executeQueryWithRetry(
      query: string,
      params: any[],
      retryCount: number = 0
    ): Promise<any> {
      try {
        const result = await entityManager.query(query, params);
        return result;
      } catch (error) {
        let e: any = error;
        if (e.code === "ER_LOCK_DEADLOCK" && retryCount < maxRetryAttempts) {
          // Retry the query after a short delay
          await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait for 1 second before retrying
          console.log(`Retry attempt ${retryCount + 1} for query: ${query}`);
          return executeQueryWithRetry(query, params, retryCount + 1);
        } else {
          throw error; // Rethrow error if it's not a deadlock or maximum retry attempts reached
        }
      }
    }

    try {
      if (req.file == undefined) {
        messageObj = req.__("Bad Gateway");
        return res.status(httpcodes["Bad Gateway"]).send({
          description: "Please upload an excel file!",
          code: messageObj.code,
          message: messageObj.message,
        });
      } else {
        let filepath = path.join(__dirname, "../uploads/" + req.file.filename);
        readXlsxFile(filepath)
          .then(async (rows: any) => {
            //  skip header
            rows.shift();
            const insertCategoryQuery = `INSERT INTO ps_m_category (cat_name, is_pos_on, business_id, outlet_id, color_code ) SELECT ?, '1', ?, ?, ?  WHERE NOT EXISTS ( SELECT 1 FROM ps_m_category WHERE business_id = ? AND outlet_id = ? AND cat_name = ? LIMIT 1)`;
            for (let i = 0; i < rows.length; i++) {
              const randomColorCode = generateRandomColorCode();
              const cat_name = rows[i][0].trim().replace(/'/g, "\\'");
              const params = [
                cat_name,
                business_id,
                outlet_id,
                randomColorCode,
                business_id,
                outlet_id,
                cat_name,
              ];
              try {
                const result = await executeQueryWithRetry(
                  insertCategoryQuery,
                  params
                );

                let categoryId =
                  result.insertId == 0
                    ? await entityManager.query(
                        "select * from ps_m_category where business_id = ? AND outlet_id = ? AND cat_name = ?",
                        [business_id, outlet_id, cat_name]
                      )
                    : result.insertId;
                categoryId =
                  result.insertId == 0 ? categoryId[0].id : result.insertId;

                const sub_cat_str = rows[i][1];
                const sub_cat_arr =
                  sub_cat_str == null ||
                  sub_cat_str == "null" ||
                  sub_cat_str == ""
                    ? []
                    : sub_cat_str.split(",");
                let f_query: any = "";
                let sub_categories =
                  sub_cat_arr.length < 0
                    ? []
                    : await sub_cat_arr.map((item: any) => {
                        let color_code = `'${generateRandomColorCode()}'`;
                        f_query =
                          f_query +
                          " " +
                          "SELECT '" +
                          item.trim().replace(/'/g, "\\'") +
                          "', '1', " +
                          business_id +
                          ",  " +
                          outlet_id +
                          ", " +
                          categoryId +
                          "," +
                          color_code +
                          " WHERE NOT EXISTS (SELECT 1 FROM ps_m_category WHERE business_id = " +
                          business_id +
                          " AND outlet_id = " +
                          outlet_id +
                          " AND cat_name = '" +
                          item.trim().replace(/'/g, "\\'") +
                          "' AND parent_id = " +
                          categoryId +
                          ") UNION ";
                      });

                if (sub_categories.length > 0) {
                  let cat_sql = `INSERT INTO ps_m_category (cat_name, is_pos_on, business_id, outlet_id, parent_id, color_code) ${f_query.slice(
                    0,
                    f_query.lastIndexOf("UNION")
                  )}`;
                  await executeQueryWithRetry(cat_sql, []);
                }

                if (i === rows.length - 1) {
                  messageObj = req.__("Success");
                  res.status(httpcodes["Ok"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: "Uploaded Successfully",
                    },
                  });
                }
              } catch (error) {
                let e: any = error;
                if (e.code == "ER_LOCK_DEADLOCK") {
                  messageObj = req.__("Success");
                  res.status(httpcodes["Ok"]).json({
                    message: {
                      code: messageObj.code,
                      description: "Uploaded Successfully",
                      message: messageObj.message,
                    },
                  });
                } else {
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    description: e.code,
                    code: messageObj.code,
                    message: messageObj.message,
                  });
                }
              }
            }
          })
          .catch((error: any) => {
            console.error(error);
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).send({
              code: messageObj.code,
              message: "Fail to import data into database!",
              description: error.message,
            });
          });
      }
    } catch (error) {
      console.error(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).send({
        code: messageObj.code,
        message: messageObj.message,
        description: "Could not upload the file: " + req.file.originalname,
      });
    }

    function generateRandomColorCode() {
      const letters = "0123456789ABCDEF";
      let colorCode = "#";
      for (let i = 0; i < 6; i++) {
        colorCode += letters[Math.floor(Math.random() * 16)];
      }
      return colorCode;
    }
  };

  /**
   * Upload images
   * @Developer Jenifer.
   * @implements no proper implements
   */
  static prod_img_upload = async (req: any, res: any) => {
    let commonObj = new Common();
    let image = req.body.image;
    image.map((item: any) =>
      commonObj.base64ToBufferImg({
        type: "",
        img: item,
        outlet_id: 0,
        business_id: 0,
      })
    );
  };
}
export default UploadController;
