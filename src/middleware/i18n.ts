/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */
import i18n from "i18n";
import { isNull } from "underscore";

const i18nMiddlware = function (
  req: { headers: { lang: any } },
  res: any,
  next: () => void
) {
  let lang = req.headers.lang;
  if (typeof lang === undefined || lang == isNull) {
    i18n.setLocale(req, "en");
  } else {
    i18n.setLocale(req, lang);
  }
  next();
};

module.exports = i18nMiddlware;
