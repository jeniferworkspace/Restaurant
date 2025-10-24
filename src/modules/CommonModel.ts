import fs from "fs";
import { FILE_PATH_DIR } from "../config/config";
import path from "path";
var nodemailer = require("nodemailer");
import config from "../config/config";
const Handlebars = require("handlebars");
var CryptoJS = require("crypto-js");
import { SmtpConfig } from "./SmtpConfigModule";
const sharp = require("sharp");
export class Common {
  constructor() {
    this.registerHelpers();
  }
  registerHelpers() {
    Handlebars.registerHelper("switch", function (arg: any) {
      switch (arg) {
        case 1:
          return "Order Placed";
        case 2:
          return "Preparing";
        case 3:
          return "Out for Delivery";
        case 4:
          return "Delivered";
        case 5:
          return "Cancelled";
        default:
          return "Invalid Status";
      }
    });

    Handlebars.registerHelper(
      "if",
      function (this: any, expression: any, options: any) {
        const context = this;
        const fn = new Function(
          "context",
          `with(context) { return (${expression}); }`
        );
        try {
          const result = fn(context);
          return result ? options.fn(this) : options.inverse(this);
        } catch (e) {
          console.warn(`Error evaluating expression: ${expression}`);
          return options.inverse(this);
        }
      }
    );
    Handlebars.registerHelper("for", function (n: any, block: any) {
      var result = "";
      for (var i = 0; i < n; ++i) result += block.fn(i);
      return result;
    });
    Handlebars.registerHelper("json", function (context: any) {
      return JSON.stringify(context, null, 2);
    });
    Handlebars.registerHelper("eq", function (a: any, b: any) {
      return a == b;
    });
    // Register the 'and' helper
    Handlebars.registerHelper("and", function () {
      return Array.prototype.every.call(arguments, Boolean);
    });
  }
  randomStringGenerator = (length: any) => {
    var result = "";
    var characters =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    var charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  };
  randomNumberGenerator = () => {
    return Math.floor(Math.random() * (10000 - 1 + 1)) + 1;
  };
  // convert base64 to image
  base64ToBufferImg = (params: any) => {
    let type = params.type;
    function randomStringGenerator(length: any) {
      var result = "";
      var characters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
      var charactersLength = characters.length;
      for (var i = 0; i < length; i++) {
        result += characters.charAt(
          Math.floor(Math.random() * charactersLength)
        );
      }
      return result;
    }
    if (params.img == undefined) {
      return "";
    } else {
      if (params.img.startsWith("data:image/")) {
        // Image is in base64 format
        var obj: any;
        var desired = params.img.replace(/[^\w\s]/gi, "_");
        desired = desired.replace(/ /g, "");

        let base64Image = params.img.split(";base64,").pop();
        const buffer = Buffer.from(base64Image, "base64");

        let dir =
          type == "website_order"
            ? path.join(__dirname, "", FILE_PATH_DIR.order)
            : type == "header_footer"
            ? path.join(__dirname, "", FILE_PATH_DIR.headerFooter)
            : type == "about_us"
            ? path.join(__dirname, "", FILE_PATH_DIR.aboutUs)
            : type == "home_page"
            ? path.join(__dirname, "", FILE_PATH_DIR.homePage)
            : path.join(__dirname, "", FILE_PATH_DIR.productDirectory);
        console.log(dir, "dirdirdir");
        var image_file = randomStringGenerator(20);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir);
        }
        if (
          type == "website_order" ||
          type == "header_footer" ||
          type == "about_us" ||
          type == "home_page"
        ) {
          fs.writeFileSync(
            dir +
              "/" +
              params.business_id +
              "-" +
              params.outlet_id +
              "-" +
              image_file +
              ".png",
            buffer
          );
        } else {
          const webpImagePath =
            dir +
            "/" +
            params.business_id +
            "-" +
            params.outlet_id +
            "-" +
            image_file +
            ".webp";
          // Convert the buffer to WebP and save the file
          sharp(buffer)
            .webp()
            .toFile(webpImagePath, (err: any, info: any) => {
              if (err) {
                console.error("Error converting image to WebP:", err);
                return null;
              }
              console.log("Image successfully converted to WebP:", info);
            });
        }
        return params.business_id + "-" + params.outlet_id + "-" + image_file;
      } else {
        // Image is not in base64 format, use the provided file name
        return type == "website_order" ||
          type == "header_footer" ||
          type == "about_us" ||
          type == "home_page"
          ? params.img.replace(/\.png$/, "")
          : params.img.replace(/\.webp$/, "");
      }
    }
  };
  // delete images
  deleteImage = (params: any) => {
    let type = params.type;
    let imgs = params.images;
    let dir =
      type == "website_order"
        ? path.join(__dirname, "", FILE_PATH_DIR.order)
        : type == "header_footer"
        ? path.join(__dirname, "", FILE_PATH_DIR.headerFooter)
        : type == "about_us"
        ? path.join(__dirname, "", FILE_PATH_DIR.aboutUs)
        : type == "home_page"
        ? path.join(__dirname, "", FILE_PATH_DIR.homePage)
        : path.join(__dirname, "", FILE_PATH_DIR.productDirectory);
    deleteFilesInFolder(dir, imgs);

    function deleteFilesInFolder(folderPath: any, filenames: any) {
      // Split the filenames string into an array
      const filesToDelete = filenames.split(",");
      // Iterate over each filename and delete it from the folder
      filesToDelete.forEach((filename: any) => {
        const filePath = path.join(folderPath, filename.trim());
        // Check if the file exists before attempting to delete
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log(`Deleted: ${filePath}`);
        } else {
          console.log(`File does not exist: ${filePath}`);
        }
      });
    }
    return true;
  };
  // Compile Handlebars template
  compileTemplate(templatePath: string, params: any) {
    const template = Handlebars.compile(fs.readFileSync(templatePath, "utf8"));
    return template(params);
  }
}
