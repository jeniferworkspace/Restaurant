import { Router } from "express";
import websiteHeaderFooterController from "../controller/WebsiteHeaderFooterController";
import websiteHomepageController from "../controller/WebsiteHomepageController";
import websiteOrderController from "../controller/WebsiteOrderController";
import websiteAboutUsController from "../controller/WebsiteAboutUsController";
import websiteSetupController from "../controller/WebsiteSetupController";
import websiteTableReserveController from "../controller/WebsiteTableReserveController";
import weekendSpecialController from "../controller/WeekendSpecialController";
import OnlineOrderPickupDeliverController from "../controller/OnlineOrderPickupDeliverController";
const upload = require("../middleware/upload");

const WebsiteSetupRouter = Router();

// website header footer
WebsiteSetupRouter.post("/header_footer", websiteHeaderFooterController.insert);
WebsiteSetupRouter.put(
  "/header_footer/:id",
  websiteHeaderFooterController.update
);
WebsiteSetupRouter.get("/header_footer", websiteHeaderFooterController.get);

// website order now
WebsiteSetupRouter.post("/order_now", websiteOrderController.insert);
WebsiteSetupRouter.put("/order_now/:id", websiteOrderController.update);
WebsiteSetupRouter.get("/order_now", websiteOrderController.get);

// website about us
WebsiteSetupRouter.post("/about_us", websiteAboutUsController.insert);
WebsiteSetupRouter.put("/about_us/:id", websiteAboutUsController.update);
WebsiteSetupRouter.get("/about_us", websiteAboutUsController.get);

// website home page
WebsiteSetupRouter.post("/home_page", websiteHomepageController.insert);
WebsiteSetupRouter.put("/home_page/:id", websiteHomepageController.update);
WebsiteSetupRouter.get("/home_page", websiteHomepageController.get);

// website weekend special
WebsiteSetupRouter.post("/weekend_special", weekendSpecialController.insert);
WebsiteSetupRouter.put("/weekend_special/:id", weekendSpecialController.update);
WebsiteSetupRouter.get("/weekend_special", weekendSpecialController.get);

// website table reservation setup
WebsiteSetupRouter.post(
  "/tbl_reservation",
  websiteTableReserveController.insert
);
WebsiteSetupRouter.put(
  "/tbl_reservation/:id",
  websiteTableReserveController.update
);
WebsiteSetupRouter.get("/tbl_reservation", websiteTableReserveController.get);

// website theme style and business location
WebsiteSetupRouter.post("/theme_setup", websiteSetupController.insert);
WebsiteSetupRouter.put("/theme_setup/:id", websiteSetupController.update);
WebsiteSetupRouter.get("/theme_setup", websiteSetupController.get);

WebsiteSetupRouter.get(
  "/validate_website_setup",
  websiteHeaderFooterController.validate_website_setup
);

// website postcode validation and deliver charge calculation
WebsiteSetupRouter.post(
  "/delivery_charge_config",
  OnlineOrderPickupDeliverController.delivery_charge_config
);
WebsiteSetupRouter.post(
  "/calculate_delivery_charge",
  OnlineOrderPickupDeliverController.calculate_delivery_charge
);
WebsiteSetupRouter.get(
  "/delivery_charge_config",
  OnlineOrderPickupDeliverController.getDeliveryChargeConfig
);
WebsiteSetupRouter.get(
  "/address_lookup",
  OnlineOrderPickupDeliverController.addressLookup
);

export default WebsiteSetupRouter;
