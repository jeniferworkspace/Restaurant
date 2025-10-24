// UnitUploadController.ts
import { getManager } from "typeorm";
import exceljs from "exceljs";
import path from "path";
const readXlsxFile = require("read-excel-file/node");
import { FileUpload } from "../modules/UnitUploadModule";
import { httpcodes } from "../config/httpcodes";
let messageObj: any;

// Unit Download
export const downloadUnit = async (req: any, res: any) => {
  let upload = new FileUpload();
  var business_id = req.query.business_id;
  var outlet_id = req.query.outlet_id;
  
  try {
    const workbook = new exceljs.Workbook();
    const worksheet = workbook.addWorksheet("Units");

    // Unit WorkSheet Header
    worksheet.columns = [
      { header: "Id", key: "id", width: 10, hidden: false },
      { header: "Unit *", key: "unit", width: 20 },
      { header: "Description *", key: "description", width: 40 },
      { header: "Is Active", key: "is_active", width: 10 },
    ];

    let params = {
      business_id: business_id,
      outlet_id: outlet_id,
    };

    upload
      .download_unit(params)
      .then(async (unit_result: any) => {
        if (unit_result == 0) {
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            description: "Query Error",
            code: messageObj.code,
            message: messageObj.message,
          });
        } else {
          let units = unit_result.units;
          const unit_array = units.map((unit: any) => ({
            id: unit.id,
            unit: unit.unit,
            description: unit.description,
            is_active: unit.is_active,
          }));

          worksheet.addRows(unit_array);

          // Add data validation for Is Active column
          for (let i = 2; i < units.length + 100; i++) {
            worksheet.getCell(`D${i}`).dataValidation = {
              type: "list",
              showErrorMessage: true,
              errorStyle: "error",
              errorTitle: "Invalid Value",
              error: "Choose Value From Dropdown",
              allowBlank: false,
              formulae: ['"0,1"'],
              showInputMessage: true,
              promptTitle: "DropDown",
              prompt: "Select 0 for Inactive or 1 for Active",
            };
          }

          res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          );
          res.setHeader(
            "Content-Disposition",
            "attachment; filename=units.xlsx"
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

// Unit Upload
export const uploadUnit = async (req: any, res: any) => {
    var business_id = req.query.business_id;
  var outlet_id = req.query.outlet_id;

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
        const unit_data = {
          id: rows[i][0],
          unit: rows[i][1].toString().trim().replace(/'/g, "\\'"),
          description: rows[i][2].toString().trim().replace(/'/g, "\\'"),
          is_active: rows[i][3] == null || rows[i][3] == "" ? "1" : rows[i][3],
          business_id: business_id,
          outlet_id: outlet_id,
        };

        await (!unit_data.id
          ? upload.insert_unit(unit_data)
          : upload.update_unit(unit_data)
        )
          .then(() => {
            if (i === rows.length - 1) {
              if (error_items.length > 0) {
                messageObj = req.__("Internal Server Error");
                return res.status(httpcodes["Internal Server Error"]).json({
                  code: messageObj.code,
                  message: "Something went wrong",
                  description:
                    "Some units are not uploaded...please check your data",
                  unit_names: error_items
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
                    description: "File Uploaded successfully",
                  },
                });
              }
            }
          })
          .catch((error: any) => {
            console.log(error);
            error_items.push(unit_data.unit);
            if (i === rows.length - 1) {
              messageObj = req.__("Internal Server Error");
              return res.status(httpcodes["Internal Server Error"]).json({
                message: {
                  code: messageObj.code,
                  message: "Something went wrong",
                  description: `Some units are not uploaded...please check your data`,
                  unit_names: error_items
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