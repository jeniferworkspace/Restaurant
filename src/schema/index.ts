/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */

import { GraphQLObjectType, GraphQLSchema } from "graphql";
// roles
import { CREATE_ROLES, UPDATE_ROLES, DELETE_ROLES } from "./mutations/roles";
import { GET_ALLROLES } from "./queries/roles";
// customers
import {
  CREATE_CUSTOMERS,
  UPDATE_CUSTOMERS,
  DELETE_CUSTOMERS,
  CREATE_CUSTOMER_QUERIES,
} from "./mutations/customers";
import { GET_ALL_EPOS_CUSTOMERS } from "./queries/customers";
// businesstype
import {
  CREATE_BUSINESSTYPE,
  UPDATE_BUSINESSTYPE,
  DELETE_BUSINESSTYPE,
} from "./mutations/businesstype";
import { GET_ALLBUSINESSTYPE } from "./queries/businesstype";
// business
import {
  CREATE_BUSINESS,
  UPDATE_BUSINESS,
  DELETE_BUSINESS,
  UPDATE_BUSINESS_IMAGE,
} from "./mutations/business";
import { GET_ALLBUSINESS } from "./queries/business";
// country
import {
  CREATE_COUNTRY,
  UPDATE_COUNTRY,
  DELETE_COUNTRY,
} from "./mutations/country";
import { GET_ALLCOUNTRY } from "./queries/country";
// invetory category
import {
  CREATE_INVENTORY_CATEGORY,
  UPDATE_INVENTORY_CATEGORY,
  DELETE_INVENTORY_CATEGORY,
} from "./mutations/inventorycategory";
import { GET_ALL_INVENTORY_CATEGORY } from "./queries/inventorycategory";
// outlet
import {
  CREATE_OUTLET,
  UPDATE_OUTLET,
  DELETE_OUTLET,
  UPDATE_OUTLET_IMAGE,
  UPDATE_OUTLET_STATUS,
} from "./mutations/outlet";
import { GET_ALLOUTLET } from "./queries/outlet";
// users
import {
  CREATE_USERS,
  UPDATE_USERS,
  DELETE_USERS,
  UPDATE_PASSWORD,
} from "./mutations/users";
import { CREATE_USERS_ATT_LOG } from "./mutations/usersAttendanceLogs"; // users attendance logs
import { GET_ALLUSERS, IS_USER_EXIST } from "./queries/users";

// tax
import {
  CREATE_TAX,
  UPDATE_TAX,
  DELETE_TAX,
  UPDATE_TAX_CONFIG,
} from "./mutations/tax";
import { GET_ALLTAX } from "./queries/tax";
// addon
import { CREATE_ADDON, UPDATE_ADDON, DELETE_ADDON } from "./mutations/addon";
import { GET_ALLADDON } from "./queries/addon";
// emptype
import {
  CREATE_EMPTYPE,
  UPDATE_EMPTYPE,
  DELETE_EMPTYPE,
} from "./mutations/emptype";
import { GET_ALLEMPTYPE } from "./queries/emptype";
// paytype
import {
  CREATE_PAYTYPE,
  UPDATE_PAYTYPE,
  DELETE_PAYTYPE,
  UPDATE_PAYTYPE_CONFIG,
} from "./mutations/paytype";
import { GET_ALLPAYTYPE } from "./queries/paytype";
// menus
import { CREATE_MENUS, UPDATE_MENUS, DELETE_MENUS } from "./mutations/menus";
import { GET_ALLMENUS } from "./queries/menus";
// menumapping
import {
  CREATE_MENUMAPPING,
  UPDATE_MENUMAPPING,
  DELETE_MENUMAPPING,
} from "./mutations/menumapping";
import { GET_ALLMENUMAPPING } from "./queries/menumapping";
// repository
import {
  CREATE_REPOSITORY,
  UPDATE_REPOSITORY,
  DELETE_REPOSITORY,
} from "./mutations/repository";
import { GET_ALLREPOSITORY } from "./queries/repository";
// category
import {
  CREATE_CATEGORY,
  UPDATE_CATEGORY,
  DELETE_CATEGORY,
} from "./mutations/category";
import { GET_ALLCATEGORY, GET_ALL_SUB_CATEGORY } from "./queries/category";
// disctype
import {
  CREATE_DISCTYPE,
  UPDATE_DISCTYPE,
  DELETE_DISCTYPE,
} from "./mutations/disctype";
import { GET_ALLDISCTYPE } from "./queries/disctype";
// employee
import {
  CREATE_EMPLOYEE,
  UPDATE_EMPLOYEE,
  DELETE_EMPLOYEE,
} from "./mutations/employee";
import { GET_ALLEMPLOYEE } from "./queries/employee";

// kot
import { GET_KOT_ORDER_ITEM_COUNT, GET_KOT_ORDERS } from "./queries/kot";

// product
import {
  GET_PRODUCTS,
  GET_FAVORITES,
  GET_ORDER_LIST,
  BARCODE_SEARCH,
  SALES_SUMMARY,
  SALES_TRANSACTIONS,
  SALES_BY_CATEGORY,
} from "./queries/posBillings";
import {
  CANCEL_ORDER,
  CLOSE_KOT_ORDER,
  BULK_KOT_ORDER_CLOSE,
} from "./mutations/posBillings";

import {
  GET_DASHBOARD,
  GET_SALES_SUMMARY,
  GET_INVOICE_SUMMARY,
  GET_INVOICE_COUNT,
  GET_SALES_COUNT,
  GET_CUSTOMER_REPORT,
  GET_PRODUCT_SUMMARY,
  GET_HIGHEST_SELLING,
  GET_SALESTRENDS,
} from "./queries/dashboard";
// settings
import {
  CREATE_SETTINGS,
  UPDATE_SETTINGS,
  DELETE_SETTINGS,
} from "./mutations/settings";
import { GET_ALLSETTINGS } from "./queries/settings";
// denominations
import {
  CREATE_DENOMINATIONS,
  UPDATE_DENOMINATIONS,
  DELETE_DENOMINATIONS,
} from "./mutations/denominations";
import { GET_ALLDENOMINATIONS } from "./queries/denominations";
// possettings
import {
  CREATE_POSSETTINGS,
  UPDATE_POSSETTINGS,
  DELETE_POSSETTINGS,
  CREATE_DAYCLOSER,
} from "./mutations/possettings";
import { GET_ALLPOSSETTINGS } from "./queries/possettings";
// coupons
import {
  CREATE_COUPONS,
  UPDATE_COUPONS,
  DELETE_COUPONS,
} from "./mutations/coupons";
import { GET_ALLCOUPONS } from "./queries/coupons";

// loyaltysettings
import {
  CREATE_LOYALTYSETTINGS,
  UPDATE_LOYALTYSETTINGS,
  DELETE_LOYALTYSETTINGS,
} from "./mutations/loyaltysettings";
import { GET_ALLLOYALTYSETTINGS } from "./queries/loyaltysettings";
// loyaltyrulessettings
import {
  CREATE_LOYALTYRULESSETTINGS,
  UPDATE_LOYALTYRULESSETTINGS,
  DELETE_LOYALTYRULESSETTINGS,
} from "./mutations/loyaltyrulessettings";
import { GET_ALLLOYALTYRULESSETTINGS } from "./queries/loyaltyrulessettings";

// pos sessions
import { GET_ALL_SESSIONS, GET_ALL_TERMINALS } from "./queries/possession";
import { DELETE_TERMINAL } from "./mutations/possession";

// tickets
import {
  CREATE_TICKETS,
  UPDATE_TICKETS,
  DELETE_TICKETS,
} from "./mutations/tickets";
import { GET_ALLTICKETS } from "./queries/tickets";

// menu schedule
import {
  CREATE_MENU_SCHEDULE,
  UPDATE_MENU_SCHEDULE,
  DELETE_MENU_SCHEDULE,
} from "./mutations/menuschedule";
import { GET_MENU_SCHEDULE } from "./queries/menuschedule";

// group category
import {
  CREATE_GROUP_CATEGORY,
  UPDATE_GROUP_CATEGORY,
  DELETE_GROUP_CATEGORY,
} from "./mutations/groupcategory";
import { GET_ALLGROUPCATEGORY } from "./queries/groupcategory";
// table config floor
import {
  CREATE_TABLE_CONFIG_FLOOR,
  UPDATE_TABLE_CONFIG_FLOOR,
  DELETE_TABLE_CONFIG_FLOOR,
} from "./mutations/tableconfigfloor";
import { GET_ALLFLOORS } from "./queries/tableconfigfloor";
// table config area
import {
  CREATE_TABLE_CONFIG_AREA,
  UPDATE_TABLE_CONFIG_AREA,
  DELETE_TABLE_CONFIG_AREA,
} from "./mutations/tableConfigArea";
import { GET_ALLAREAS } from "./queries/tableconfigarea";
// table configuration
import {
  CREATE_TABLE_CONFIG,
  UPDATE_TABLE_CONFIG,
  UPDATE_TABLE_CONFIG_STATUS,
  DELETE_TABLE_CONFIG,
} from "./mutations/tableconfiguration";
import { GET_TABLECONFIGURATION } from "./queries/tableconfiguration";
// meal combo
import {
  CREATE_MEAL_COMBO,
  UPDATE_MEAL_COMBO,
  DELETE_MEAL_COMBO,
} from "./mutations/mealcombo";
import { GET_ALLMEALCOMBO } from "./queries/mealcombo";

// miscellaneous
import {
  CREATE_MISCELLANEOUS,
  UPDATE_MISCELLANEOUS,
  DELETE_MISCELLANEOUS,
  UPDATE_MISCELLANEOUS_CONFIG,
} from "./mutations/miscellaneous";
import { GET_ALLMISCELLANEOUS } from "./queries/miscellaneous";
// uom
import { CREATE_UOM, UPDATE_UOM, DELETE_UOM } from "./mutations/uom";
import { GET_ALLUOM } from "./queries/uom";
// unit
import { CREATE_UNIT, UPDATE_UNIT, DELETE_UNIT } from "./mutations/unit";
import { GET_ALLUNIT } from "./queries/unit";
// mainCategory
import {
  CREATE_MAIN_CATEGORY,
  UPDATE_MAIN_CATEGORY,
  DELETE_MAIN_CATEGORY,
} from "./mutations/maincatgory";
import { GET_MAIN_CATEGORY } from "./queries/maincategory";
//Next Imports

const RootQuery = new GraphQLObjectType({
  name: "RootQuery",
  fields: {
    // roles
    getAllRoles: GET_ALLROLES,
    // businesstype
    getAllBusinesstype: GET_ALLBUSINESSTYPE,
    // business
    getAllBusiness: GET_ALLBUSINESS,
    // country
    getAllCountry: GET_ALLCOUNTRY,
    // outlet
    getAllOutlet: GET_ALLOUTLET,
    // users
    getAllUsers: GET_ALLUSERS,
    isUserExist: IS_USER_EXIST,
    // tax
    getAllTax: GET_ALLTAX,
    // miscellanewous
    getAllMiscellaneous: GET_ALLMISCELLANEOUS,
    // addon
    getAllAddon: GET_ALLADDON,
    // emptype
    getAllEmptype: GET_ALLEMPTYPE,
    // paytype
    getAllPaytype: GET_ALLPAYTYPE,
    // menus
    getAllMenus: GET_ALLMENUS,
    // menumapping
    getAllMenumapping: GET_ALLMENUMAPPING,
    // repository
    getAllRepository: GET_ALLREPOSITORY,
    // category
    getAllCategory: GET_ALLCATEGORY,
    getAllSubCategory: GET_ALL_SUB_CATEGORY,
    // disctype
    getAllDisctype: GET_ALLDISCTYPE,
    // employee
    getAllEmployee: GET_ALLEMPLOYEE,
    // Dashboard
    getDashboard: GET_DASHBOARD,
    getSummary: GET_SALES_SUMMARY,
    getInvoiceCount: GET_INVOICE_COUNT,
    getInvoiceSummary: GET_INVOICE_SUMMARY,
    getSalesCount: GET_SALES_COUNT,
    getCustomerSummary: GET_CUSTOMER_REPORT,
    getProductSummary: GET_PRODUCT_SUMMARY,
    getHighestSelling: GET_HIGHEST_SELLING,
    getSalesTrends: GET_SALESTRENDS,
    // Billing,Customers
    getProducts: GET_PRODUCTS,
    getfavorites: GET_FAVORITES,
    getBillingCustomers: GET_ALL_EPOS_CUSTOMERS,
    getOrderList: GET_ORDER_LIST,
    barcodeSearch: BARCODE_SEARCH,
    salesSummary: SALES_SUMMARY,
    transactionSummary: SALES_TRANSACTIONS,
    salesByCategory: SALES_BY_CATEGORY,
    // kot
    kotOrderTotalItemCout: GET_KOT_ORDER_ITEM_COUNT,
    getKotOrderList: GET_KOT_ORDERS,
    // settings
    getAllSettings: GET_ALLSETTINGS,
    // denominations
    getAllDenominations: GET_ALLDENOMINATIONS,
    // possettings
    getAllPossettings: GET_ALLPOSSETTINGS,
    // coupons
    getAllCoupons: GET_ALLCOUPONS,
    // loyaltysettings
    getAllLoyaltysettings: GET_ALLLOYALTYSETTINGS,
    // loyaltyrulessettings
    getAllLoyaltyrulessettings: GET_ALLLOYALTYRULESSETTINGS,
    // POS Session
    getAllSession: GET_ALL_SESSIONS,
    getAllTerminal: GET_ALL_TERMINALS,
    // tickets
    getAllTickets: GET_ALLTICKETS,
    // uom
    getAllUom: GET_ALLUOM,
    // unit
    getAllUnit: GET_ALLUNIT,
    // menu schedule
    getAllMenuSchedules: GET_MENU_SCHEDULE,
    // group category
    getAllGroupCategory: GET_ALLGROUPCATEGORY,
    // Table Config Floor
    getAllTableConfigFloor: GET_ALLFLOORS,
    // Table config area
    getAllTableConfigArea: GET_ALLAREAS,
    // Table configuration
    getTableConfiguration: GET_TABLECONFIGURATION,
    // meal combo
    getAllMealCompo: GET_ALLMEALCOMBO,
    //get main category
    getAllMainCategory: GET_MAIN_CATEGORY,

    // inventory category
    getAllInventoryCategory: GET_ALL_INVENTORY_CATEGORY,
  },
});

const Mutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    // roles
    createRoles: CREATE_ROLES,
    updateRoles: UPDATE_ROLES,
    deleteRoles: DELETE_ROLES,
    // customers
    createCustomers: CREATE_CUSTOMERS,
    createCustomersQueries: CREATE_CUSTOMER_QUERIES,
    updateCustomers: UPDATE_CUSTOMERS,
    deleteCustomers: DELETE_CUSTOMERS,
    // businesstype
    createBusinesstype: CREATE_BUSINESSTYPE,
    updateBusinesstype: UPDATE_BUSINESSTYPE,
    deleteBusinesstype: DELETE_BUSINESSTYPE,
    // business
    createBusiness: CREATE_BUSINESS,
    updateBusiness: UPDATE_BUSINESS,
    deleteBusiness: DELETE_BUSINESS,
    updateBusinessImage: UPDATE_BUSINESS_IMAGE,
    // country
    createCountry: CREATE_COUNTRY,
    updateCountry: UPDATE_COUNTRY,
    deleteCountry: DELETE_COUNTRY,
    // outlet
    createOutlet: CREATE_OUTLET,
    updateOutlet: UPDATE_OUTLET,
    deleteOutlet: DELETE_OUTLET,
    updateOutletImage: UPDATE_OUTLET_IMAGE,
    updateOutletStatus: UPDATE_OUTLET_STATUS,

    // users
    createUsers: CREATE_USERS,
    updateUsers: UPDATE_USERS,
    updateUsersPassword: UPDATE_PASSWORD,
    deleteUsers: DELETE_USERS,
    createUserAttLog: CREATE_USERS_ATT_LOG,

    // tax
    createTax: CREATE_TAX,
    updateTax: UPDATE_TAX,
    deleteTax: DELETE_TAX,
    updateTaxConfig: UPDATE_TAX_CONFIG,
    // addon
    createAddon: CREATE_ADDON,
    updateAddon: UPDATE_ADDON,
    deleteAddon: DELETE_ADDON,
    // emptype
    createEmptype: CREATE_EMPTYPE,
    updateEmptype: UPDATE_EMPTYPE,
    deleteEmptype: DELETE_EMPTYPE,
    // paytype
    createPaytype: CREATE_PAYTYPE,
    updatePaytype: UPDATE_PAYTYPE,
    deletePaytype: DELETE_PAYTYPE,
    updatePaytypeConfig: UPDATE_PAYTYPE_CONFIG,
    // menus
    createMenus: CREATE_MENUS,
    updateMenus: UPDATE_MENUS,
    deleteMenus: DELETE_MENUS,
    // menumapping
    createMenumapping: CREATE_MENUMAPPING,
    updateMenumapping: UPDATE_MENUMAPPING,
    deleteMenumapping: DELETE_MENUMAPPING,
    // repository
    createRepository: CREATE_REPOSITORY,
    updateRepository: UPDATE_REPOSITORY,
    deleteRepository: DELETE_REPOSITORY,
    // category
    createCategory: CREATE_CATEGORY,
    updateCategory: UPDATE_CATEGORY,
    deleteCategory: DELETE_CATEGORY,
    // disctype
    createDisctype: CREATE_DISCTYPE,
    updateDisctype: UPDATE_DISCTYPE,
    deleteDisctype: DELETE_DISCTYPE,
    // employee
    createEmployee: CREATE_EMPLOYEE,
    updateEmployee: UPDATE_EMPLOYEE,
    deleteEmployee: DELETE_EMPLOYEE,
    // settings
    createSettings: CREATE_SETTINGS,
    updateSettings: UPDATE_SETTINGS,
    deleteSettings: DELETE_SETTINGS,
    // denominations
    createDenominations: CREATE_DENOMINATIONS,
    updateDenominations: UPDATE_DENOMINATIONS,
    deleteDenominations: DELETE_DENOMINATIONS,
    // possettings
    createPossettings: CREATE_POSSETTINGS,
    updatePossettings: UPDATE_POSSETTINGS,
    deletePossettings: DELETE_POSSETTINGS,
    dayCloser: CREATE_DAYCLOSER,
    // posTerminals
    deleteTerminal: DELETE_TERMINAL,
    // coupons
    createCoupons: CREATE_COUPONS,
    updateCoupons: UPDATE_COUPONS,
    deleteCoupons: DELETE_COUPONS,
    // Billing,Customers
    cancelOrder: CANCEL_ORDER,
    cancelKotOrder: CLOSE_KOT_ORDER,
    closeAllKotOrders: BULK_KOT_ORDER_CLOSE,
    // loyaltysettings
    createLoyaltysettings: CREATE_LOYALTYSETTINGS,
    updateLoyaltysettings: UPDATE_LOYALTYSETTINGS,
    deleteLoyaltysettings: DELETE_LOYALTYSETTINGS,
    // loyaltyrulessettings
    createLoyaltyrulessettings: CREATE_LOYALTYRULESSETTINGS,
    updateLoyaltyrulessettings: UPDATE_LOYALTYRULESSETTINGS,
    deleteLoyaltyrulessettings: DELETE_LOYALTYRULESSETTINGS,
    // tickets
    createTickets: CREATE_TICKETS,
    updateTickets: UPDATE_TICKETS,
    deleteTickets: DELETE_TICKETS,
    // menu schedule
    createMenuSchedule: CREATE_MENU_SCHEDULE,
    updateMenuSchedule: UPDATE_MENU_SCHEDULE,
    deleteMenuSchedule: DELETE_MENU_SCHEDULE,
    // GroupCategory
    createGroupCategory: CREATE_GROUP_CATEGORY,
    updateGroupCategory: UPDATE_GROUP_CATEGORY,
    deletegroupcategory: DELETE_GROUP_CATEGORY,
    // table cofig floor
    createTableConfigFloor: CREATE_TABLE_CONFIG_FLOOR,
    updateTableConfigFloor: UPDATE_TABLE_CONFIG_FLOOR,
    deleteTableConfigFloor: DELETE_TABLE_CONFIG_FLOOR,
    // table cofig area
    createTableConfigArea: CREATE_TABLE_CONFIG_AREA,
    updateTableConfigArea: UPDATE_TABLE_CONFIG_AREA,
    deleteTableConfigArea: DELETE_TABLE_CONFIG_AREA,
    // table cofiguration
    createTableConfiguration: CREATE_TABLE_CONFIG,
    updateTableConfiguration: UPDATE_TABLE_CONFIG,
    updateTableStatus: UPDATE_TABLE_CONFIG_STATUS,
    deleteTableConfiguration: DELETE_TABLE_CONFIG,
    // meal combo
    createmealcombo: CREATE_MEAL_COMBO,
    updatemealcombo: UPDATE_MEAL_COMBO,
    deletemealcombo: DELETE_MEAL_COMBO,
    // miscellaneous
    createMiscellaneous: CREATE_MISCELLANEOUS,
    updateMiscellaneous: UPDATE_MISCELLANEOUS,
    deleteMiscellaneous: DELETE_MISCELLANEOUS,
    updateMiscellaneousConfig: UPDATE_MISCELLANEOUS_CONFIG,
    // uom
    createUom: CREATE_UOM,
    updateUom: UPDATE_UOM,
    deleteUom: DELETE_UOM,
    // unit
    createUnit: CREATE_UNIT,
    updateUnit: UPDATE_UNIT,
    deleteUnit: DELETE_UNIT,
    // mainCategory
    createMainCategory: CREATE_MAIN_CATEGORY,
    updateMainCategory: UPDATE_MAIN_CATEGORY,
    deleteMainCategory: DELETE_MAIN_CATEGORY,
    // inventory category
    createInventoryCategory: CREATE_INVENTORY_CATEGORY,
    updateInventoryCategory: UPDATE_INVENTORY_CATEGORY,
    deleteInventoryCategory: DELETE_INVENTORY_CATEGORY,
  },
});

export const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});
