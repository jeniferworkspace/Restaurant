/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */

import { Router } from "express";
import authRouter from "./auth.routes";
import superAdminRouter from "./superadmin.routes";
import outletTimeRouter from "./outletTime.routes";
import featureOptionsRouter from "./featureOptions.routes";
import subscriptionRouter from "./subscription.routes";
import productRouter from "./product.routes";
import orderRouter from "./order.routes";
import couponRouter from "./coupon.routes";
import cardMachineRouter from "./cardMachine.routes";
import notificationRouter from "./notification.routes";
import onlinePaymentRouter from "./onlineOrderPayment.routes";
import onlinePayment from "./onlinePayment.routes";
import qrOrderPayment from "./qrOrderPayment.routes";
import websiteSetupRouter from "./websiteSetup.routes";
import customerAddressMap from "./customerAddressMap.routes";
import uploadImageRouter from "./uploadImage.routes";
import uploadAudioRouter from "./uploadAudio.routes";
import uploadRouter from "./upload.routes";
import cartProduct from "./cartProduct.routes";
import inventoryProduct from "./inventoryProduct.routes";
import inventoryProductSale from "./inventorySales.routes";
import tableReservationRouter from "./tableReservation.routes";
import PaymentCardRouter from "./paymentCardConfig.routes";
import deliverooRouter from "./deliveroo.routes";
import dynoSwiggyZomatoRouter from "./dynoSwiggyZomato.routes";
// import importexportRouter from "./importexport.routes";
// import inventory from "./inventory/index";
const routes = Router();
// Implement API base paths with their corresponding resources and the associated actions performed in their respective containing files.
routes.use("/api/v1/auth", authRouter);
routes.use("/api/v1/admin", superAdminRouter);
routes.use("/api/v1/outlet", outletTimeRouter);
routes.use("/api/v1/featureOption", featureOptionsRouter);
routes.use("/api/v1/subscription", subscriptionRouter);
routes.use("/api/v1/product", productRouter);
routes.use("/api/v1/order", orderRouter);
routes.use("/api/v1/coupon", couponRouter);
routes.use("/api/v1/cards", cardMachineRouter);
routes.use("/api/v1/notification", notificationRouter);
routes.use("/api/v1/tbl_reservation", tableReservationRouter);
routes.use("/api/v1/onlineOrder", onlinePaymentRouter);
routes.use("/api/v1/onlinePayment", onlinePayment);
routes.use("/api/v1/qrOrderPayment", qrOrderPayment);
routes.use("/api/v1/websiteSetup", websiteSetupRouter);
routes.use("/api/v1/image_upload", uploadImageRouter);
routes.use("/api/v1/audio_upload", uploadAudioRouter);
routes.use("/api/v1/cart_product", cartProduct);
routes.use("/api/v1/customer_address", customerAddressMap);
routes.use("/api/v1/inventory/sale", inventoryProductSale);
routes.use("/api/v1/inventory", inventoryProduct);
routes.use("/api/v1/upload", uploadRouter);
routes.use("/api/v1/payment_card", PaymentCardRouter);
routes.use("/api/v1/deliveroo", deliverooRouter);
routes.use("/api/v1/dynoSwiggyZomato", dynoSwiggyZomatoRouter);
// routes.use("/api/v1/inventory_reports", importexportRouter);
// routes.use("/api/v1/inventory", inventory);

export default routes;
