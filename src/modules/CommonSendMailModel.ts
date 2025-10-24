var nodemailer = require("nodemailer");
import config from "../config/config";
var CryptoJS = require("crypto-js");
import { SmtpConfig } from "./SmtpConfigModule";

export class CommonSendMail {
  mailsend = async (params: any) => {
    try {
      // Initialize variables
      let transporter: any;
      let mail_from = "";

      // Prepare attachments if provided
      const attachments =
        params.filename && params.filename !== ""
          ? [
              {
                filename: params.filename,
                path: params.filepath,
                content: params.content || "",
              },
            ]
          : [];

      // Get SMTP configuration from database
      const SmtpConfigObj = new SmtpConfig();
      const result = await SmtpConfigObj.get({
        business_id: params.business_id,
        outlet_id: params.outlet_id,
      });

      if (!result || result.length === 0) {
        // Fallback to default Gmail configuration if no SMTP config found
        transporter = createDefaultTransport();
        mail_from = "POS Team <" + config.user + ">";
      } else {
        const smtpConfig = result[0];
        const decryptedPassword = decryptPassword(smtpConfig.password);

        // Configure transporter based on email provider
        if (params.mail_to == "pos_customer") {
          // Always use default transport for customer emails
          transporter = createDefaultTransport();
          mail_from = "POS Team <" + config.user + ">";
        } else if (smtpConfig.user_mail.includes("@gmail.com")) {
          // Gmail configuration
          transporter = createGmailTransport(
            smtpConfig.user_mail,
            decryptedPassword
          );
          mail_from = smtpConfig.user_mail;
        } else if (
          smtpConfig.user_mail.includes("@outlook.com") ||
          smtpConfig.user_mail.includes("@hotmail.com") ||
          smtpConfig.user_mail.includes("@live.com")
        ) {
          // Outlook configuration
          transporter = createOutlookTransport(
            smtpConfig.user_mail,
            decryptedPassword
          );
          mail_from = smtpConfig.user_mail;
        } else {
          // Generic SMTP configuration for other providers
          transporter = createCustomSmtpTransport(
            smtpConfig,
            decryptedPassword
          );
          mail_from = smtpConfig.user_mail;
        }
      }
      // Create mail options
      const mailOptions = {
        from: mail_from,
        to: params.email,
        subject: params.mail_subject,
        html: params.mailContent,
        attachments: attachments.length > 0 ? attachments : undefined,
      };
      // Send email
      const info = await transporter.sendMail(mailOptions);
      console.log(`Email sent to ${params.email}: ${info.response}`);
      return { success: true, info };
    } catch (error) {
      console.error("Error********** sending email:", error);
      return { success: false, error };
    }
  };
}

// Helper functions for creating different transporter types
function createDefaultTransport() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}

function createGmailTransport(email: string, password: string) {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: email,
      pass: password,
    },
  });
}

function createOutlookTransport(email: string, password: string) {
  return nodemailer.createTransport({
    host: "smtp-mail.outlook.com",
    port: 587,
    secure: false, // Use STARTTLS
    auth: {
      user: email,
      pass: password,
    },
    tls: {
      ciphers: "SSLv3",
      rejectUnauthorized: false,
    },
  });
}

function createCustomSmtpTransport(smtpConfig: any, password: string) {
  return nodemailer.createTransport({
    host: smtpConfig.smtp_host,
    port: smtpConfig.smtp_port,
    secure: smtpConfig.smtp_port == 465, // True for port 465, false for other ports
    auth: {
      user: smtpConfig.user_mail,
      pass: password,
    },
  });
}

function decryptPassword(encryptedPassword: string) {
  return CryptoJS.AES.decrypt(encryptedPassword, "EWEPOS@2021").toString(
    CryptoJS.enc.Utf8
  );
}
