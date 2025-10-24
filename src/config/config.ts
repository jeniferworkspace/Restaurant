export const FILE_PATH_DIR = {
  i18LocaleLanguages: ["en", "ta"],
  i18LocaleDirectory: "./locales",
  schemaTypeDefsDirectory: "../schema/typedefs",
  entityDirectory: "../entities",
  categoryDirectory: "../files/category",
  productDirectory: "../files/products",
  headerFooter: "../files/onlineOrders/headerFooter",
  homePage: "../files/onlineOrders/homePage",
  aboutUs: "../files/onlineOrders/aboutUs",
  order: "../files/onlineOrders/order",
  icon: "../files/onlineOrders/icon",
  weekendSpecial: "../files/onlineOrders/weekendSpecial",
  tableReserve: "../files/onlineOrders/tableReservation",
  graphqlSchemaQueriesDirectory: "../schema/queries",
  graphqlSchemaMutationsDirectory: "../schema/mutations",
  graphqlSchemaIndexDirectory: "../schema",

  reactPageDirectory: "../../client/src/app/Pages",
  reactContainersDirectory: "./client/src/app/Containers",
  reactContainersDirectory1: "../../client/src/app/Containers",
  importContainersDirectory: "../Containers",
  reactQueryDirectory: "../../client/src/app/GraphqlQuery/Query",
  //Deliveroo config
  deliverooWebhookEndpoints: {
    orderEvents: "/webhooks/deliveroo/order-events",
    menuEvents: "/webhooks/deliveroo/menu-events",
  },
};
export default {
  jwtSecret: "@QEGTUI",
  jwtExpiry: "2h",
  jwtRefreshExpiry: "24h",
  user: "efficientworkstech@gmail.com",
  pass: "pyhoyrofsyjlfnyt",
  allow_terminal: 75,
  product_cost: 1000,
  base_url:
    process.env.ENV == "dev"
      ? "https://dev-restaurant.eezzypos.com/"
      : process.env.ENV == "prod"
      ? "https://restaurant.eezzypos.com/"
      : process.env.ENV == "uat"
      ? "https://staging.eezzypos.com/"
      : "http://192.168.29.129:8004/",
};

export const EW_AUTO_CONFIGS = {
  FLD_NAME: "field name",
  FLD_TYPE: "field type",
  FLD_UPDATE: "field update",
  FLD_LENGTH: "length",
  FLD_KEY: "key",
  FLD_JOIN: "is_join",
  FLD_NULL: "null",
  FLD_DEFAULT: "default",
  FLD_EXTRA: "extra",
};

export const EW_MYSQL_GRAPHQL_FIELDS_MAPPING: any = {
  int: "GraphQLID",
  intPK: "GraphQLID",
  varchar: "GraphQLString",
  mediumtext: "GraphQLString",
  enum: "GraphQLString",
  datetime: "GraphQLDate",
  date: "GraphQLDate",
  timestamp: "GraphQLDate",
  float: "GraphQLFloat",
  blob: "GraphQLUpload",
};

export const EW_MYSQL_TYPEORM_FIELDS_MAPPING: any = {
  intPK: { type: "number", col: "@PrimaryGeneratedColumn()" },
  int: { type: "Number", col: "@Column()" },
  float: {
    type: "Number",
    col: '@Column("float",{ precision: 5, scale: 2, default: "0.00" })',
  },
  varchar: {
    type: "String",
    col: "@Column()",
    nullcol: "@Column({ nullable: true })",
  },
  mediumtext: {
    type: "String",
    col: '@Column({ nullable: true,type:"mediumtext" })',
  },
  text: {
    type: "String",
    col: '@Column({ nullable: true,type:"text" })',
  },
  blob: {
    type: "String",
    col: "@Column()",
    nullcol: "@Column({ nullable: true })",
  },
  enum: {
    type: "Number",
    col: '@Column({ type: "enum", enum: ["0","1"], default: "1" })',
  },
  datetime: {
    type: "Date",
    col: '@Column({ type: "datetime", default: () => "now()" })',
  },
  date: {
    type: "Date",
    col: '@Column({ type: "date", default: () => "CURDATE()" })',
  },
  timestamp: {
    type: "Date",
    col: '@Column({ type: "timestamp", default: () => "now()", onUpdate: "CURRENT_TIMESTAMP()" })',
  },
};
