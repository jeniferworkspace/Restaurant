import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { WebsiteHomePage } from "../modules/WebsiteHomePageModule";
import { Code } from "typeorm";
const upload = require("../middleware/upload");
let messageObj: any;
/**
 * Website setup home page
 */
class websiteHomepageController {
  /**
   * Insert website setup home page details for create dynamic website
   * @Params token,home page details details,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: any, res: any) => {
    try {
      // Use the multer middleware in your controller
      upload.fields([
        { name: "home_section_one_banner_images", maxCount: 5 },
        { name: "home_section_one_banner_images_two", maxCount: 5 },
        { name: "home_section_one_banner_images_three", maxCount: 5 },
        { name: "home_section_three_background_image", maxCount: 5 },
        { name: "home_section_three_card_one_image", maxCount: 5 },
        { name: "home_section_three_card_two_image", maxCount: 5 },
        { name: "home_section_three_card_three_image", maxCount: 5 },
        { name: "home_section_four_card_one_image", maxCount: 5 },
        { name: "home_section_four_card_two_image", maxCount: 5 },
        { name: "home_section_four_card_three_image", maxCount: 5 },
        { name: "home_section_four_card_four_image", maxCount: 5 },
        { name: "home_section_six_background_images", maxCount: 5 },
        { name: "home_section_two_layout_images_one", maxCount: 5 },
        { name: "home_section_two_layout_images_two", maxCount: 5 },
        { name: "home_section_two_layout_images_three", maxCount: 5 },
        { name: "home_section_two_layout_images_four", maxCount: 5 },
        { name: "home_section_six_background_images_one", maxCount: 5 },
        { name: "home_section_six_background_images_two", maxCount: 5 },
      ])(req, res, function (err: any) {
        if (err) {
          console.log(err);
          messageObj = req.__("Bad Request");
          res.status(httpcodes["Bad Request"]).json({
            message: {
              code: messageObj.code,
              description: err.message,
              message: "Multer error",
            },
          });
        } else {
          const requiredFields = [
            "home_section_one_banner_images",
            "home_section_one_banner_images_two",
            "home_section_one_banner_images_three",
            "home_section_three_card_three_image",
            "home_section_three_background_image",
            "home_section_three_card_one_image",
            "home_section_three_card_two_image",
            "home_section_four_card_one_image",
            "home_section_four_card_two_image",
            "home_section_four_card_three_image",
            "home_section_four_card_four_image",
            "home_section_two_layout_images_one",
            "home_section_two_layout_images_two",
            "home_section_two_layout_images_three",
            "home_section_two_layout_images_four",
            "home_section_six_background_images_one",
            "home_section_six_background_images_two",
          ];
          let missingField = "";

          for (let field of requiredFields) {
            if (req.files[field] == undefined || req.files[field].length < 0) {
              missingField = field;
              break;
            }
          }

          if (missingField) {
            messageObj = req.__("Unprocessable Entity");
            res.status(httpcodes["Unprocessable Entity"]).json({
              message: {
                code: messageObj.code,
                description: `field missing ${missingField}`,
                message: messageObj.message,
              },
            });
          } else {
            function img_fle_name(images: any) {
              const imageNames =
                images.length > 0
                  ? images
                      .map(
                        (image: any) =>
                          `${req.body.business_id}-${req.body.outlet_id}-${image.originalname}`
                      )
                      .join(",")
                  : "";
              return imageNames;
            }
            const home_section_one_banner_images_two: any = img_fle_name(
              req.files["home_section_one_banner_images_two"]
            );
            const home_section_one_banner_images: any = img_fle_name(
              req.files["home_section_one_banner_images"]
            );
            const home_section_one_banner_images_three: any = img_fle_name(
              req.files["home_section_one_banner_images_three"]
            );
            let home_section_three_background_image: any = img_fle_name(
              req.files["home_section_three_background_image"]
            );
            let home_section_three_card_one_image: any = img_fle_name(
              req.files["home_section_three_card_one_image"]
            );
            let home_section_three_card_two_image: any = img_fle_name(
              req.files["home_section_three_card_two_image"]
            );
            let home_section_three_card_three_image: any = img_fle_name(
              req.files["home_section_three_card_three_image"]
            );
            let home_section_four_card_one_image: any = img_fle_name(
              req.files["home_section_four_card_one_image"]
            );
            let home_section_four_card_two_image: any = img_fle_name(
              req.files["home_section_four_card_two_image"]
            );
            let home_section_four_card_three_image: any = img_fle_name(
              req.files["home_section_four_card_three_image"]
            );
            let home_section_four_card_four_image: any = img_fle_name(
              req.files["home_section_four_card_four_image"]
            );
            let home_section_two_layout_images_one: any = img_fle_name(
              req.files["home_section_two_layout_images_one"]
            );
            let home_section_two_layout_images_two: any = img_fle_name(
              req.files["home_section_two_layout_images_two"]
            );
            let home_section_two_layout_images_three: any = img_fle_name(
              req.files["home_section_two_layout_images_three"]
            );
            let home_section_two_layout_images_four: any = img_fle_name(
              req.files["home_section_two_layout_images_four"]
            );
            let home_section_six_background_images_one: any = img_fle_name(
              req.files["home_section_six_background_images_one"]
            );
            let home_section_six_background_images_two: any = img_fle_name(
              req.files["home_section_six_background_images_two"]
            );

            let params = req.body;
            let args = {
              sec_one_banner_type: params.home_section_one_banner_type,
              sec_one_label_title: params.home_section_one_label_title,
              sec_one_description: params.home_section_one_description,
              sec_one_heading: params.home_section_one_heading,
              sec_two_layout: params.home_section_two_layout,
              sec_two_label_title: params.home_section_two_label_title,
              sec_two_heading: params.home_section_two_heading,
              sec_two_description: params.home_section_two_description,
              sec_three_layout: params.home_section_three_layout,
              sec_three_label_title: params.home_section_three_label_title,
              sec_three_heading: params.home_section_three_heading,
              outlet_id: params.outlet_id,
              business_id: params.business_id,
              sec_three_card_one_title_name:
                params.home_section_three_card_one_title_name,
              sec_three_card_one_title_link:
                params.home_section_three_card_one_title_link,
              sec_three_card_two_title_name:
                params.home_section_three_card_two_title_name,
              sec_three_card_two_title_link:
                params.home_section_three_card_two_title_link,
              sec_three_card_three_title_name:
                params.home_section_three_card_three_title_name,
              sec_three_card_three_title_link:
                params.home_section_three_card_three_title_link,
              sec_four_layout: params.home_section_four_layout,
              sec_four_card_one_label: params.home_section_four_card_one_label,
              sec_four_card_one_heading:
                params.home_section_four_card_one_heading,
              sec_four_card_one_offer_name:
                params.home_section_four_card_one_offer_name,
              sec_four_card_two_label: params.home_section_four_card_two_label,
              sec_four_card_two_heading:
                params.home_section_four_card_two_heading,
              sec_four_card_two_offer_name:
                params.home_section_four_card_two_offer_name,
              sec_four_card_three_label:
                params.home_section_four_card_three_label,
              sec_four_card_three_heading:
                params.home_section_four_card_three_heading,
              sec_four_card_three_offer_name:
                params.home_section_four_card_three_offer_name,
              sec_four_card_four_label:
                params.home_section_four_card_four_label,
              sec_four_card_four_heading:
                params.home_section_four_card_four_heading,
              sec_four_card_four_offer_name:
                params.home_section_four_card_four_offer_name,
              sec_five_point_one_caption:
                params.home_section_five_point_one_caption,
              sec_five_point_one_description:
                params.home_section_five_point_one_description,
              sec_five_point_two_caption:
                params.home_section_five_point_two_caption,
              sec_five_point_two_description:
                params.home_section_five_point_two_description,
              sec_five_point_three_caption:
                params.home_section_five_point_three_caption,
              sec_five_point_three_description:
                params.home_section_five_point_three_description,
              sec_five_point_four_caption:
                params.home_section_five_point_four_caption,
              sec_five_point_four_description:
                params.home_section_five_point_four_description,
              sec_six_layout: params.home_section_six_layout,
              sec_six_label: params.home_section_six_label,
              sec_six_heading: params.home_section_six_heading,
              sec_six_description: params.home_section_six_description,
              sec_five_point_four_icon:
                params.home_section_five_point_four_icon,
              sec_five_point_three_icon:
                params.home_section_five_point_three_icon,
              sec_five_point_two_icon: params.home_section_five_point_two_icon,
              sec_four_card_four_img: home_section_four_card_four_image,
              sec_five_layout: params.home_section_five_layout,
              sec_five_point_one_icon: params.home_section_five_point_one_icon,
              sec_four_card_three_img: home_section_four_card_three_image,
              sec_four_card_two_img: home_section_four_card_two_image,
              sec_four_card_one_img: home_section_four_card_one_image,
              sec_three_card_three_img: home_section_three_card_three_image,
              sec_three_card_two_img: home_section_three_card_two_image,
              sec_three_card_one_img: home_section_three_card_one_image,
              sec_three_background_img: home_section_three_background_image,
              sec_one_banner_img_slider:
                params.home_section_one_banner_img_slider,
              sec_one_banner_imgs: home_section_one_banner_images,
              sec_one_banner_imgs_two: home_section_one_banner_images_two,
              sec_one_banner_imgs_three: home_section_one_banner_images_three,
              sec_two_layout_images_one: home_section_two_layout_images_one,
              sec_two_layout_images_two: home_section_two_layout_images_two,
              sec_two_layout_images_three: home_section_two_layout_images_three,
              sec_two_layout_images_four: home_section_two_layout_images_four,
              sec_six_background_images_one:
                home_section_six_background_images_one,
              sec_six_background_images_two:
                home_section_six_background_images_two,
            };
            const homePage = new WebsiteHomePage();
            homePage
              .insert(args)
              .then((result) => {
                messageObj = req.__("Success");
                res.status(httpcodes["Ok"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: "Record Inseted successfully",
                  },
                  data: result,
                });
              })
              .catch((error) => {
                console.log(error);
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: error.code,
                  },
                });
              });
          }
        }
      });
    } catch (error) {
      console.error(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: error,
        },
      });
    }
  };
  /**
   * Update website setup home page details for create dynamic website
   * @Params token,home page details details,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: any, res: any) => {
    try {
      // Use the multer middleware in your controller
      upload.fields([
        { name: "home_section_one_banner_images", maxCount: 5 },
        { name: "home_section_one_banner_images_two", maxCount: 5 },
        { name: "home_section_one_banner_images_three", maxCount: 5 },
        { name: "home_section_three_background_image", maxCount: 5 },
        { name: "home_section_three_card_one_image", maxCount: 5 },
        { name: "home_section_three_card_two_image", maxCount: 5 },
        { name: "home_section_three_card_three_image", maxCount: 5 },
        { name: "home_section_four_card_one_image", maxCount: 5 },
        { name: "home_section_four_card_two_image", maxCount: 5 },
        { name: "home_section_four_card_three_image", maxCount: 5 },
        { name: "home_section_four_card_four_image", maxCount: 5 },
        { name: "home_section_two_layout_images_one", maxCount: 5 },
        { name: "home_section_two_layout_images_two", maxCount: 5 },
        { name: "home_section_two_layout_images_three", maxCount: 5 },
        { name: "home_section_two_layout_images_four", maxCount: 5 },
        { name: "home_section_six_background_images_one", maxCount: 5 },
        { name: "home_section_six_background_images_two", maxCount: 5 },
      ])(req, res, function (err: any) {
        if (err) {
          console.log(err);
          messageObj = req.__("Method Not Allowed");
          res.status(httpcodes["Method Not Allowed"]).json({
            message: {
              code: messageObj.code,
              description: err,
              message: messageObj.message,
            },
          });
        } else {
          const requiredFields = [
            "home_section_one_banner_images",
            "home_section_one_banner_images_two",
            "home_section_one_banner_images_three",
            "home_section_three_card_three_image",
            "home_section_three_background_image",
            "home_section_three_card_one_image",
            "home_section_three_card_two_image",
            "home_section_four_card_one_image",
            "home_section_four_card_two_image",
            "home_section_four_card_three_image",
            "home_section_four_card_four_image",
            "home_section_two_layout_images_one",
            "home_section_two_layout_images_two",
            "home_section_two_layout_images_three",
            "home_section_two_layout_images_four",
            "home_section_six_background_images_one",
            "home_section_six_background_images_two",
          ];

          let missingField = "";
          for (let field of requiredFields) {
            if (req.files[field] == undefined) {
              missingField = typeof field === "string" ? "" : field;
              break;
            }
          }

          if (missingField) {
            messageObj = req.__("Unprocessable Entity");
            res.status(httpcodes["Unprocessable Entity"]).json({
              message: {
                code: messageObj.code,
                description: messageObj.description,
                message: `field missing ${missingField}`,
              },
            });
          } else {
            function img_fle_name(images: any) {
              const imageNames =
                images.length > 0
                  ? images
                      .map(
                        (image: any) =>
                          `${req.body.business_id}-${req.body.outlet_id}-${image.originalname}`
                      )
                      .join(",")
                  : "";
              return imageNames;
              // Handle text field logic
            }
            let params = req.body;
            const home_section_one_banner_images: any =
              typeof req.body.home_section_one_banner_images === "string"
                ? req.body.home_section_one_banner_images
                : img_fle_name(req.files["home_section_one_banner_images"]);
            const home_section_one_banner_images_two: any =
              typeof req.body.home_section_one_banner_images_two === "string"
                ? req.body.home_section_one_banner_images_two
                : img_fle_name(req.files["home_section_one_banner_images_two"]);
            const home_section_one_banner_images_three: any =
              typeof req.body.home_section_one_banner_images_three === "string"
                ? req.body.home_section_one_banner_images_three
                : img_fle_name(
                    req.files["home_section_one_banner_images_three"]
                  );
            let home_section_two_layout_images_one: any =
              typeof req.body.home_section_two_layout_images_one === "string"
                ? req.body.home_section_two_layout_images_one
                : img_fle_name(req.files["home_section_two_layout_images_one"]);
            let home_section_two_layout_images_two: any =
              typeof req.body.home_section_two_layout_images_two === "string"
                ? req.body.home_section_two_layout_images_two
                : img_fle_name(req.files["home_section_two_layout_images_two"]);
            let home_section_two_layout_images_three: any =
              typeof req.body.home_section_two_layout_images_three === "string"
                ? req.body.home_section_two_layout_images_three
                : img_fle_name(
                    req.files["home_section_two_layout_images_three"]
                  );
            let home_section_two_layout_images_four: any =
              typeof req.body.home_section_two_layout_images_four === "string"
                ? req.body.home_section_two_layout_images_four
                : img_fle_name(
                    req.files["home_section_two_layout_images_four"]
                  );
            let home_section_six_background_images_one: any =
              typeof req.body.home_section_six_background_images_one ===
              "string"
                ? req.body.home_section_six_background_images_one
                : img_fle_name(
                    req.files["home_section_six_background_images_one"]
                  );
            let home_section_six_background_images_two: any =
              typeof req.body.home_section_six_background_images_two ===
              "string"
                ? req.body.home_section_six_background_images_two
                : img_fle_name(
                    req.files["home_section_six_background_images_two"]
                  );
            let home_section_three_background_image: any =
              typeof req.body.home_section_three_background_image === "string"
                ? req.body.home_section_three_background_image
                : img_fle_name(
                    req.files["home_section_three_background_image"]
                  );
            let home_section_three_card_one_image: any =
              typeof req.body.home_section_three_card_one_image === "string"
                ? req.body.home_section_three_card_one_image
                : img_fle_name(req.files["home_section_three_card_one_image"]);
            let home_section_three_card_two_image: any =
              typeof req.body.home_section_three_card_two_image === "string"
                ? req.body.home_section_three_card_two_image
                : img_fle_name(req.files["home_section_three_card_two_image"]);
            let home_section_three_card_three_image: any =
              typeof req.body.home_section_three_card_three_image === "string"
                ? req.body.home_section_three_card_three_image
                : img_fle_name(
                    req.files["home_section_three_card_three_image"]
                  );
            let home_section_four_card_one_image: any =
              typeof req.body.home_section_four_card_one_image === "string"
                ? req.body.home_section_four_card_one_image
                : img_fle_name(req.files["home_section_four_card_one_image"]);
            let home_section_four_card_two_image: any =
              typeof req.body.home_section_four_card_two_image === "string"
                ? req.body.home_section_four_card_two_image
                : img_fle_name(req.files["home_section_four_card_two_image"]);
            let home_section_four_card_three_image: any =
              typeof req.body.home_section_four_card_three_image === "string"
                ? req.body.home_section_four_card_three_image
                : img_fle_name(req.files["home_section_four_card_three_image"]);
            let home_section_four_card_four_image: any =
              typeof req.body.home_section_four_card_four_image === "string"
                ? req.body.home_section_four_card_four_image
                : img_fle_name(req.files["home_section_four_card_four_image"]);
            let args = {
              sec_one_banner_type: params.home_section_one_banner_type,
              sec_one_label_title: params.home_section_one_label_title,
              sec_one_description: params.home_section_one_description,
              sec_one_heading: params.home_section_one_heading,
              sec_two_layout: params.home_section_two_layout,
              sec_two_label_title: params.home_section_two_label_title,
              sec_two_heading: params.home_section_two_heading,
              sec_two_description: params.home_section_two_description,
              sec_three_layout: params.home_section_three_layout,
              sec_three_label_title: params.home_section_three_label_title,
              sec_three_heading: params.home_section_three_heading,
              sec_one_banner_img_slider:
                params.home_section_one_banner_img_slider,
              sec_one_banner_imgs: home_section_one_banner_images,
              sec_one_banner_imgs_two: home_section_one_banner_images_two,
              sec_one_banner_imgs_three: home_section_one_banner_images_three,
              outlet_id: params.outlet_id,
              business_id: params.business_id,
              sec_three_card_one_title_name:
                params.home_section_three_card_one_title_name,
              sec_three_card_one_title_link:
                params.home_section_three_card_one_title_link,
              sec_three_card_two_title_name:
                params.home_section_three_card_two_title_name,
              sec_three_card_two_title_link:
                params.home_section_three_card_two_title_link,
              sec_three_card_three_title_name:
                params.home_section_three_card_three_title_name,
              sec_three_card_three_title_link:
                params.home_section_three_card_three_title_link,
              sec_four_layout: params.home_section_four_layout,
              sec_four_card_one_label: params.home_section_four_card_one_label,
              sec_four_card_one_heading:
                params.home_section_four_card_one_heading,
              sec_four_card_one_offer_name:
                params.home_section_four_card_one_offer_name,
              sec_four_card_two_label: params.home_section_four_card_two_label,
              sec_four_card_two_heading:
                params.home_section_four_card_two_heading,
              sec_four_card_two_offer_name:
                params.home_section_four_card_two_offer_name,
              sec_four_card_three_label:
                params.home_section_four_card_three_label,
              sec_four_card_three_heading:
                params.home_section_four_card_three_heading,
              sec_four_card_three_offer_name:
                params.home_section_four_card_three_offer_name,
              sec_four_card_four_label:
                params.home_section_four_card_four_label,
              sec_four_card_four_heading:
                params.home_section_four_card_four_heading,
              sec_four_card_four_offer_name:
                params.home_section_four_card_four_offer_name,
              sec_five_point_one_caption:
                params.home_section_five_point_one_caption,
              sec_five_point_one_description:
                params.home_section_five_point_one_description,
              sec_five_point_two_caption:
                params.home_section_five_point_two_caption,
              sec_five_point_two_description:
                params.home_section_five_point_two_description,
              sec_five_point_three_caption:
                params.home_section_five_point_three_caption,
              sec_five_point_three_description:
                params.home_section_five_point_three_description,
              sec_five_point_four_caption:
                params.home_section_five_point_four_caption,
              sec_five_point_four_description:
                params.home_section_five_point_four_description,
              sec_six_layout: params.home_section_six_layout,
              sec_six_label: params.home_section_six_label,
              sec_six_heading: params.home_section_six_heading,
              sec_six_description: params.home_section_six_description,
              sec_five_point_four_icon:
                params.home_section_five_point_four_icon,
              sec_five_point_three_icon:
                params.home_section_five_point_three_icon,
              sec_five_point_two_icon: params.home_section_five_point_two_icon,
              sec_four_card_four_img: home_section_four_card_four_image,
              sec_five_layout: params.home_section_five_layout,
              sec_five_point_one_icon: params.home_section_five_point_one_icon,
              sec_four_card_three_img: home_section_four_card_three_image,
              sec_four_card_two_img: home_section_four_card_two_image,
              sec_four_card_one_img: home_section_four_card_one_image,
              sec_three_card_three_img: home_section_three_card_three_image,
              sec_three_card_two_img: home_section_three_card_two_image,
              sec_three_card_one_img: home_section_three_card_one_image,
              sec_three_background_img: home_section_three_background_image,
              sec_two_layout_images_one: home_section_two_layout_images_one,
              sec_two_layout_images_two: home_section_two_layout_images_two,
              sec_two_layout_images_three: home_section_two_layout_images_three,
              sec_two_layout_images_four: home_section_two_layout_images_four,
              sec_six_background_images_one:
                home_section_six_background_images_one,
              sec_six_background_images_two:
                home_section_six_background_images_two,
            };
            const homePage = new WebsiteHomePage();
            homePage
              .update(args, params.id)
              .then((result) => {
                messageObj = req.__("Success");
                res.status(httpcodes["Ok"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: "Record Updated Successfully",
                  },
                  data: result,
                });
              })
              .catch((error) => {
                console.log(error);
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: error.code,
                  },
                });
              });
          }
        }
      });
    } catch (error) {
      console.error(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: error,
        },
      });
    }
  };
  /**
   * get website setup home page details
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query;
    const homePage = new WebsiteHomePage();
    homePage
      .get(params)
      .then((result) => {
        if (result.length > 0) {
          let data = result[result.length - 1];
          data.home_section_five_point_one_icon = {
            id: data.home_section_five_point_one_icon_id,
            image: data.home_section_five_point_one_icon,
          };
          data.home_section_five_point_two_icon = {
            id: data.home_section_five_point_two_icon_id,
            image: data.home_section_five_point_two_icon,
          };
          data.home_section_five_point_three_icon = {
            id: data.home_section_five_point_three_icon_id,
            image: data.home_section_five_point_three_icon,
          };
          data.home_section_five_point_four_icon = {
            id: data.home_section_five_point_four_icon_id,
            image: data.home_section_five_point_four_icon,
          };
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: data,
          });
        } else {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: result,
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
}
export default websiteHomepageController;
