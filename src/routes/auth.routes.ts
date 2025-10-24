import { Router } from "express";
import AuthController from "../controller/AuthController";
import OnlineOrderController from "../controller/OnlineOrderController";
import SmtpConfigController from "../controller/SmtpConfigController";
import { checkJwt } from "../middleware/auth";

const authRouter = Router();
//Login route
authRouter.post("/", AuthController.login);
authRouter.get("/me", AuthController.login_me);

//Role menus route
authRouter.get("/rolemenus", AuthController.getRoleMenuMapping);

//Setup Guide
authRouter.get("/setup_guide", AuthController.setup_guide);

//Change my password
authRouter.post("/change-password", [checkJwt], AuthController.changePassword);

//Change Terminal name
authRouter.put("/update_terminal", AuthController.updateTerminalName);

//is accepted terms and conditions
authRouter.put("/is_accepted", AuthController.updateTermsConditions);

//Change Terminal name
authRouter.post("/refresh_token", AuthController.refreshToken);

//forgot password
authRouter.post("/forgot-password", AuthController.forgotPassword);

//invoice
authRouter.post("/email_invoice", AuthController.emailInvoice);

//logout
authRouter.put("/logout", AuthController.logout);

//check is domain exists
authRouter.get("/is_domain_exists", AuthController.is_domain_exists);

//get users based on outlet register id
authRouter.get("/get_outlet_users", AuthController.get_outlet_users);

//Get business, outlet
authRouter.get("/get_outlet", OnlineOrderController.get_outlet);
/* Online Order APIs */
//Register customer route
authRouter.post("/register_customer", OnlineOrderController.register_customer);

//verify OTP
authRouter.post("/verifyOTP", OnlineOrderController.verifyOTP);

//Resend OTP
authRouter.post("/sendOTP", OnlineOrderController.sendOTP);

//login Customer
authRouter.get("/login_customer/verify", OnlineOrderController.login_customer);
authRouter.post("/login_customer", OnlineOrderController.login_customer);

authRouter.get(
  "/online_orders_count",
  OnlineOrderController.online_orders_count
);

/* SMTP config for online order customers */

authRouter.get("/smtp/", SmtpConfigController.get);
authRouter.get("/smtp/:id", SmtpConfigController.get);
authRouter.post("/smtp", SmtpConfigController.insert);
authRouter.put("/smtp/:id", SmtpConfigController.update);
authRouter.delete("/smtp/:id", SmtpConfigController.delete);

export default authRouter;
