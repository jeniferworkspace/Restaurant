import fs from "fs";
import {
  FILE_PATH_DIR,
  EW_AUTO_CONFIGS,
  EW_MYSQL_GRAPHQL_FIELDS_MAPPING,
  EW_MYSQL_TYPEORM_FIELDS_MAPPING,
} from "../config/config";
//Path
import path from "path";
import { logger } from "../helper/default.logger";
import Handlebars from "handlebars";
const NAMESPACE = "EW_GenGraphQL Class";
export class EW_GenGraphQL {
  //extends EWBase {

  /**
   *
   * @param table
   * @param fields
   * @param updae
   * @returns
   */
  generateEntity = (table: any, fields: any, update: any) => {
    let entityName = table.split("_").pop();
    entityName += "Entity";

    console.log("entity name: ", entityName);

    //To create the Entity
    let file = path.join(__dirname, FILE_PATH_DIR.entityDirectory, entityName + ".ts");
    console.log(file);
    //If update is true and file exists, continue to update the typedef.
    if (!update && fs.existsSync(file)) {
      console.log("TypeDef already existis. ", file);
      //file exists already.
      return false;
    }
    //Getting the typedefs.hbs template.
    let entityTemplate = fs.readFileSync(
      path.join(__dirname, "../templates/entity.hbs"),
      "utf8"
    );

    let entityClassContentData = "";
    //loop through fields array.
    for (let idx in fields) {
      let fieldType = fields[idx][EW_AUTO_CONFIGS.FLD_TYPE].toString();
      let fieldNull = fields[idx][EW_AUTO_CONFIGS.FLD_NULL].toString();

      console.log(
        "fieldType",
        fieldType,
        "Entity Field Type: ",
        EW_MYSQL_TYPEORM_FIELDS_MAPPING[fieldType].type,
        EW_MYSQL_TYPEORM_FIELDS_MAPPING[fieldType].col
      );
      if (
        (fieldNull == "null" || fieldNull == "") &&
        (fieldType == "varchar" || fieldType == "int")
      ) {
        var entityColumn =
          EW_MYSQL_TYPEORM_FIELDS_MAPPING[fieldType].nullcol.toString() + "\n";
      } else {
        var entityColumn =
          EW_MYSQL_TYPEORM_FIELDS_MAPPING[fieldType].col.toString() + "\n";
      }
      entityColumn +=
        fields[idx][EW_AUTO_CONFIGS.FLD_NAME].toString() +
        "!:" +
        EW_MYSQL_TYPEORM_FIELDS_MAPPING[fieldType].type +
        ";\n\n";
      console.log("entitycolum: ", entityColumn);
      entityClassContentData += entityColumn;
    }
    entityClassContentData = entityClassContentData.toString();
    //entity data to be merged with Entity Template
    //
    let entityData = {
      entityClassName: table,
      entityClassContent: entityClassContentData,
    };

    //Handlebar compiling of template
    let template = Handlebars.compile(entityTemplate);

    //Attaching the data with Template.
    let finalEntity = template(entityData);

    //Template is ready. write it into a file.
    console.log("HandleBar Result:", finalEntity);
    fs.writeFileSync(file, finalEntity, "utf8");
    return true;
  };

  /**
   * Funcion to generate TypeDef
   * @param table
   * @param fields
   * @param update
   * @returns
   */
  generateTypeDef = (table: any, fields: any, update: any) => {
    try {
      let schemaName = table.split("_").pop();

      //creating a file in /schema/typedefs folder.
      let file = path.join(
        __dirname,
        FILE_PATH_DIR.schemaTypeDefsDirectory,
        schemaName + ".ts"
      );
      console.log(file);

      //If update is true and file exists, continue to update the typedef.
      if (!update && fs.existsSync(file)) {
        console.log("TypeDef already existis. ", file);
        //file exists already.
        return false;
      }
      //Getting the typedefs.hbs template.
      let typedefTemplate = fs.readFileSync(
        path.join(__dirname, "../templates/typedefs.hbs"),
        "utf8"
      );
      let imports = "";
      //Preparing the TypeDef fields json.
      let typedefFields = `{`;
      //loop through fields
      console.log(fields.length);
      for (let idx in fields) {
        //   Getting the EW_AUTO_CONFIG FIELD TYPE ( int, varchar, etc.,)
        // and mapping it with GraphQL Type
        // and generating json
        let fieldType = fields[idx][EW_AUTO_CONFIGS.FLD_TYPE].toString();
        console.log(
          "fieldType",
          fieldType,
          "Graphql Type: ",
          EW_MYSQL_GRAPHQL_FIELDS_MAPPING[fieldType]
        );

        // Getting the EW_AUTO_CONFIG FIELD JOIN ( yes, no)
        // and mapping it with GraphQL Type
        let isJoin = fields[idx][EW_AUTO_CONFIGS.FLD_JOIN].toString();
        // if isJoin == yes  make join field names
        if (isJoin == "yes") {
          typedefFields =
            typedefFields +
            fields[idx][EW_AUTO_CONFIGS.FLD_NAME] +
            `:{type:` +
            EW_MYSQL_GRAPHQL_FIELDS_MAPPING[fieldType] +
            `},`;
          let joinName = fields[idx][EW_AUTO_CONFIGS.FLD_EXTRA].toString();

          let joinTblName = fields[idx][EW_AUTO_CONFIGS.FLD_EXTRA].toString();
          // Resolver function for the join table
          let resolve = `async resolve(parent: any, args: any, context: any) {`;
          resolve += `\n `;
          resolve += `const { ` + fields[idx][EW_AUTO_CONFIGS.FLD_NAME] + `}`;
          resolve += ` = parent;`;
          resolve += `\n `;
          resolve +=
            `return ` +
            joinName +
            `.findOne({ where: { id: ` +
            fields[idx][EW_AUTO_CONFIGS.FLD_NAME] +
            ` } });`;
          resolve += `},`;

          joinName = joinName.split("_").pop();
          typedefFields =
            typedefFields +
            joinName +
            `:{type:` +
            joinName +
            `Type,\n` +
            resolve +
            `},`;

          //capitalize first letter
          const typeDefImport = `${joinName}Type`;

          //entity name.
          let entityName = joinTblName.split("_").pop();
          entityName += "Entity";

          //preparing impors statement.
          imports += `import {${joinTblName}} from "${
            "../" + FILE_PATH_DIR.entityDirectory + "/" + entityName
          }"`;
          imports += "\n ";
          imports += `import {${typeDefImport}} from "${
            "../" + FILE_PATH_DIR.schemaTypeDefsDirectory + "/" + joinName
          }"`;
          imports += "\n ";
        } else {
          typedefFields =
            typedefFields +
            fields[idx][EW_AUTO_CONFIGS.FLD_NAME] +
            `:{type:` +
            EW_MYSQL_GRAPHQL_FIELDS_MAPPING[fieldType] +
            `},`;
        }
      }
      //Completing the json templates ("it's actually handled as string ")
      typedefFields = typedefFields + `}`;

      //typedef data to be merged with TypeDef Template
      //
      let typeDefData = {
        typedefName: schemaName + "Type",
        tableName: schemaName,
        fieldsObj: typedefFields,
        imports: imports,
      };

      //Handlebar compiling of template
      let template = Handlebars.compile(typedefTemplate);

      //Attaching the data with Template.
      let finalTypeDef = template(typeDefData);

      //Template is ready. write it into a file.
      console.log("HandleBar Result:", finalTypeDef);
      fs.writeFileSync(file, finalTypeDef);
      logger.info(NAMESPACE, "TypeDef is generated properly for: ", table);
      let replaceInDef = fs.readFileSync(file, "utf-8");
      let find = "&#x3D;";
      let Update = replaceInDef.replace(find, " = ");
      fs.writeFileSync(file, Update);

      let replaceInDef1 = fs.readFileSync(file, "utf-8");
      let find1 = "&#x3D;";
      let Update1 = replaceInDef1.replace(find1, " = ");
      fs.writeFileSync(file, Update1);

      let replaceInDef2 = fs.readFileSync(file, "utf-8");
      let find2 = "&#x3D;";
      let Update2 = replaceInDef2.replace(find2, " = ");
      fs.writeFileSync(file, Update2);

      return true;
    } catch (err) {
      logger.error(
        NAMESPACE,
        "Error in Generating TypeDef for: ",
        table,
        " Check it with Product Admin!"
      );
      return false;
    }
  };

  /**
   *Generate graphql query.
   * @param table
   * @param fields
   * @param update
   */
  generateGraphqlQuery = (table: any, fields: any, update: any) => {
    try {
      //entity name.
      let entityName = table.split("_").pop();
      entityName += "Entity";

      //Schema Name
      let schemaName = table.split("_").pop();
      //capitalize first letter
      const typeDef = `${schemaName}Type`;

      console.log(entityName);
      console.log(schemaName);
      console.log(typeDef);

      //preparing impors statement.
      let imports = "";
      imports = `import {${table}} from "${
        "../" + FILE_PATH_DIR.entityDirectory + "/" + entityName
      }"`;
      imports += "\n ";
      imports += `import {${typeDef}} from "${
        "../" + FILE_PATH_DIR.schemaTypeDefsDirectory + "/" + schemaName
      }"`;
      console.log(imports);
      let queryName = "GET_ALL" + schemaName.toUpperCase();

      //typedef data to be merged with TypeDef Template
      //
      let queryData = {
        imports: imports,
        query_name: queryName,
        typedef: typeDef,
        table: table,
      };

      //Getting the query.hbs template.
      let queryTemplate = fs.readFileSync(
        path.join(__dirname, "../templates/query.hbs"),
        "utf8"
      );

      //Handlebar compiling of template
      let template = Handlebars.compile(queryTemplate);

      //Attaching the data with Template.
      let finalQuery = template(queryData);

      //Template is ready. write it into a file.
      console.log("HandleBar Result:", finalQuery);

      let file = path.join(
        __dirname,
        FILE_PATH_DIR.graphqlSchemaQueriesDirectory,
        schemaName + ".ts"
      );
      console.log(file);
      fs.writeFileSync(file, finalQuery);
    } catch (err) {}
  };
  /**
   *Generate graphql query.
   * @param table
   * @param fields
   * @param update
   */
  generateGraphqlMutation = (table: any, fields: any, update: any) => {
    try {
      let name = table.split("_").pop();
      //entity name.
      let entityName = table.split("_").pop();
      entityName += "Entity";

      //Schema Name
      let schemaName = table.split("_").pop();
      //capitalize first letter
      const typeDef = `${schemaName}Type`;

      //preparing impors statement.
      let imports = "";
      imports = `import {${table}} from "${
        "../" + FILE_PATH_DIR.entityDirectory + "/" + entityName
      }"`;
      imports += "\n ";
      imports += `import {${typeDef}} from "${
        "../" + FILE_PATH_DIR.schemaTypeDefsDirectory + "/" + schemaName
      }"`;
      // console.log(imports);
      let createQuery = "CREATE_" + schemaName.toUpperCase();
      let updateQuery = "UPDATE_" + schemaName.toUpperCase();
      let deleteQuery = "DELETE_" + schemaName.toUpperCase();

      //Preparing the TypeDef fields json.
      let typedefFields = `{`;

      let resolve_args = `{`;
      //loop through fields
      for (let idx in fields) {
        //   Getting the EW_AUTO_CONFIG FIELD TYPE ( int, varchar, etc.,)
        // and mapping it with GraphQL Type
        // and generating json
        let fieldType = fields[idx][EW_AUTO_CONFIGS.FLD_TYPE].toString();

        // id: { type: GraphQLID },
        typedefFields =
          typedefFields +
          fields[idx][EW_AUTO_CONFIGS.FLD_NAME] +
          `:{type:` +
          EW_MYSQL_GRAPHQL_FIELDS_MAPPING[fieldType] +
          `},`;

        // update field variable
        let isFieldUpdate = fields[idx][EW_AUTO_CONFIGS.FLD_UPDATE].toString();

        if (isFieldUpdate == "yes") {
          resolve_args =
            resolve_args + fields[idx][EW_AUTO_CONFIGS.FLD_NAME] + `,`;
        }
      }
      //Completing the json templates ("it's actually handled as string ")
      typedefFields = typedefFields + `}`;

      //Remove last comma , in args string;
      resolve_args = resolve_args.replace(/,\s*$/, "");
      //Completing the json resove args ("it's actually handled as string ")
      resolve_args = resolve_args + `}`;

      //mutation data to be merged with mutation Template
      let mutationData = {
        name: name,
        imports: imports,
        createQuery: createQuery,
        updateQuery: updateQuery,
        deleteQuery: deleteQuery,
        typedef: typeDef,
        table: table,
        fieldsObj: typedefFields,
        fieldArgs: resolve_args,
      };

      //Getting the query.hbs template.
      let mutationTemplate = fs.readFileSync(
        path.join(__dirname, "../templates/mutation.hbs"),
        "utf8"
      );

      //Handlebar compiling of template
      let template = Handlebars.compile(mutationTemplate);

      //Attaching the data with Template.
      let finalMutation = template(mutationData);

      //Template is ready. write it into a file.
      console.log("HandleBar Result:", finalMutation);

      let file = path.join(
        __dirname,
        FILE_PATH_DIR.graphqlSchemaMutationsDirectory,
        schemaName + ".ts"
      );
      console.log(file);
      fs.writeFileSync(file, finalMutation);
    } catch (err) {}
  };

  /**
   *Generate graphql query.
   * @param table
   * @param update
   */
  updateIndex = (table: any, update: any) => {
    try {
      //Schema Name
      let schemaName = table.split("_").pop();

      let createQuery = "CREATE_" + schemaName.toUpperCase();
      let updateQuery = "UPDATE_" + schemaName.toUpperCase();
      let deleteQuery = "DELETE_" + schemaName.toUpperCase();
      let getQuery = "GET_ALL" + schemaName.toUpperCase();

      //capitalize first letter
      const queryName =
        schemaName.charAt(0).toUpperCase() + schemaName.slice(1);

      //mutation data to be merged with mutation Template
      let indexData = {
        createQuery: createQuery,
        updateQuery: updateQuery,
        deleteQuery: deleteQuery,
        getQuery: getQuery,
        schemaName: schemaName,
        queryName: queryName,
      };

      //Getting the query.hbs template.
      let indexTemplate = fs.readFileSync(
        path.join(__dirname, "../templates/index.hbs"),
        "utf8"
      );
      //Handlebar compiling of template
      let template = Handlebars.compile(indexTemplate);
      //Attaching the data with Template.
      let updateIndex = template(indexData);

      let file = path.join(
        __dirname,
        FILE_PATH_DIR.graphqlSchemaIndexDirectory,
        "index.ts"
      );

      // import update
      let readFile = fs.readFileSync(file, "utf-8");
      let findValue = "//Next Imports";
      let importValueUpdate = readFile.replace(findValue, updateIndex);
      fs.writeFileSync(file, importValueUpdate);

      //Getting the query.hbs template.
      let indexQueryTemplate = fs.readFileSync(
        path.join(__dirname, "../templates/indexquery.hbs"),
        "utf8"
      );
      //Query data to be updated in indexquery template
      let queryUpdateValue = "getAll" + queryName;
      let queryData = {
        getQuery: getQuery,
        schemaName: schemaName,
        getQueryKey: queryUpdateValue,
      };
      //Handlebar compiling of template
      let QueryTemplate = Handlebars.compile(indexQueryTemplate);
      //Attaching the data with Template.
      let updateQueryIndex = QueryTemplate(queryData);

      let readQueryUpdate = fs.readFileSync(file, "utf-8");
      let findQuery = "//Next Query";
      let queryValueUpdate = readQueryUpdate.replace(
        findQuery,
        updateQueryIndex
      );
      fs.writeFileSync(file, queryValueUpdate);

      //Getting the query.hbs template.
      let indexMutationTemplate = fs.readFileSync(
        path.join(__dirname, "../templates/indexmutation.hbs"),
        "utf8"
      );
      //Query data to be updated in indexquery template
      //Handlebar compiling of template
      let mutationTemplate = Handlebars.compile(indexMutationTemplate);
      //Attaching the data with Template.
      let updateMutationIndex = mutationTemplate(indexData);

      let readMutationUpdate = fs.readFileSync(file, "utf-8");
      let findMutation = "//Next Mutation";
      let mutationValueUpdate = readMutationUpdate.replace(
        findMutation,
        updateMutationIndex
      );
      fs.writeFileSync(file, mutationValueUpdate);
    } catch (err) {}
  };
  /**
   *
   * @param table
   * @param fields
   * @param updae
   * @returns
   */
  generatePages = (table: any, fields: any, update: any) => {
    let pageName = table.split("_").pop();

    let page = pageName.charAt(0).toUpperCase() + pageName.slice(1);

    //To create the Entity
    let file = path.join(
      __dirname,
      FILE_PATH_DIR.reactPageDirectory,
      pageName + "Page.tsx"
    );
    console.log(file);
    //Getting the typedefs.hbs template.
    let pageTemplate = fs.readFileSync(
      path.join(__dirname, "../templates/react_pages.hbs"),
      "utf8"
    );

    //preparing impors statement.
    let componentName = pageName.charAt(0).toUpperCase() + pageName.slice(1);
    var dir = FILE_PATH_DIR.reactContainersDirectory + "/" + componentName;
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir);
    }
    let imports = "";
    imports = `import ${page} from "${
      "" + FILE_PATH_DIR.importContainersDirectory + "/" + page + "/" + page
    }"`;
    const breadCrumbs =
      '[{ title: "Home", href: "#", current: false },{ title: "Settings", href: "#", current: false },{ title: "Users", href: "#", current: true },]';
    //
    let pageData = {
      pageName: pageName,
      page: page,
      breadCrumbs: breadCrumbs,
      imports: imports,
      title: pageName + "Page",
    };

    //Handlebar compiling of template
    let template = Handlebars.compile(pageTemplate);

    //Attaching the data with Template.
    let finalEntity = template(pageData);

    //Template is ready. write it into a file.
    console.log("HandleBar Result:", finalEntity);
    fs.writeFileSync(file, finalEntity, "utf8");
    return true;
  };

  /**
   *
   * @param table
   * @param fields
   * @param updae
   * @returns
   */
  generateComponent = (table: any, fields: any, update: any) => {
    let pageName = table.split("_").pop();

    //capitalize first letter
    let componentName = pageName.charAt(0).toUpperCase() + pageName.slice(1);

    let typedefFields = `{`;
    for (let idx in fields) {
      typedefFields =
        typedefFields + fields[idx][EW_AUTO_CONFIGS.FLD_NAME] + `:"",`;
    }
    //Completing the json templates ("it's actually handled as string ")
    typedefFields = typedefFields + `}`;

    let file = path.join(
      __dirname,
      FILE_PATH_DIR.reactContainersDirectory1,
      "/" + componentName + "/" + componentName + ".tsx"
    );
    console.log(file);
    //Getting the typedefs.hbs template.
    let componentTemplate = fs.readFileSync(
      path.join(__dirname, "../templates/react_componets.hbs"),
      "utf8"
    );

    //
    let componentData = {
      pageName: pageName,
      fieldsObj: typedefFields,
      componentName: componentName,
      propsName: componentName + "Props",
      title: pageName + "Page",
    };

    //Handlebar compiling of template
    let template = Handlebars.compile(componentTemplate);

    //Attaching the data with Template.
    let finalTemplate = template(componentData);

    fs.writeFileSync(file, finalTemplate, "utf8");
    return true;
  };
  /**
   *
   * @param table
   * @param fields
   * @param updae
   * @returns
   */
  generateQuery = (table: any, fields: any, update: any) => {
    let pageName = table.split("_").pop();
    let schemaName = table.split("_").pop();

    //capitalize first letter
    let componentName = pageName.charAt(0).toUpperCase() + pageName.slice(1);

    let queryName = "GETQUERY" + schemaName.toUpperCase();

    let typedefFields = `{`;
    //loop through fields
    console.log(fields.length);
    for (let idx in fields) {
      let fieldType = fields[idx][EW_AUTO_CONFIGS.FLD_TYPE].toString();

      let isJoin = fields[idx][EW_AUTO_CONFIGS.FLD_JOIN].toString();
      // if isJoin == yes  make join field names
      if (isJoin == "yes") {
        typedefFields =
          typedefFields + fields[idx][EW_AUTO_CONFIGS.FLD_NAME] + `\n`;
        let joinName = fields[idx][EW_AUTO_CONFIGS.FLD_EXTRA].toString();

        let joinTblName = fields[idx][EW_AUTO_CONFIGS.FLD_EXTRA].toString();
        // Resolver function for the join table

        joinName = joinName.split("_").pop();
        typedefFields = typedefFields + joinName + `{id,names}`;
      } else {
        typedefFields =
          typedefFields + fields[idx][EW_AUTO_CONFIGS.FLD_NAME] + `\n`;
      }
    }
    //Completing the json templates ("it's actually handled as string ")
    typedefFields = typedefFields + `}`;

    let file = path.join(
      __dirname,
      FILE_PATH_DIR.reactQueryDirectory,
      "/" + componentName + ".tsx"
    );
    console.log(file);
    //Getting the typedefs.hbs template.
    let queryTemplate = fs.readFileSync(
      path.join(__dirname, "../templates/react_query.hbs"),
      "utf8"
    );

    //
    let componentData = {
      pageName: pageName,
      fieldsObj: typedefFields,
      componentName: componentName,
      queryName: queryName,
      title: pageName + "Page",
    };

    //Handlebar compiling of template
    let template = Handlebars.compile(queryTemplate);

    //Attaching the data with Template.
    let finalTemplate = template(componentData);

    fs.writeFileSync(file, finalTemplate, "utf8");
    return true;
  };
  /**
   *
   * @param table
   * @param fields
   * @param updae
   * @returns
   */
  generateMutation = (table: any, fields: any, update: any) => {
    let pageName = table.split("_").pop();
    let schemaName = table.split("_").pop();

    //capitalize first letter
    let componentName = pageName.charAt(0).toUpperCase() + pageName.slice(1);

    let queryName = "GETQUERY" + schemaName.toUpperCase();
    let variables = "";
    let mutationVariables = "";
    let typedefFields = `{`;
    //loop through fields
    console.log(fields.length);
    for (let idx in fields) {
      let fieldType = fields[idx][EW_AUTO_CONFIGS.FLD_TYPE].toString();

      let isJoin = fields[idx][EW_AUTO_CONFIGS.FLD_JOIN].toString();
      // if isJoin == yes  make join field names
      if (isJoin == "yes") {
        typedefFields =
          typedefFields + fields[idx][EW_AUTO_CONFIGS.FLD_NAME] + `\n`;
        let joinName = fields[idx][EW_AUTO_CONFIGS.FLD_EXTRA].toString();

        let joinTblName = fields[idx][EW_AUTO_CONFIGS.FLD_EXTRA].toString();
        // Resolver function for the join table

        joinName = joinName.split("_").pop();
        typedefFields = typedefFields + joinName + `{id,names}`;
      } else {
        var varField =
          fields[idx][EW_AUTO_CONFIGS.FLD_NAME].toString() +
          ":" +
          " $" +
          fields[idx][EW_AUTO_CONFIGS.FLD_NAME].toString() +
          "\n";
        var varField1 =
          "$" +
          fields[idx][EW_AUTO_CONFIGS.FLD_NAME].toString() +
          ":" +
          EW_MYSQL_TYPEORM_FIELDS_MAPPING[fieldType].type +
          "!\n";
        typedefFields =
          typedefFields + fields[idx][EW_AUTO_CONFIGS.FLD_NAME] + `\n`;

        variables += varField1;
        mutationVariables += varField;
      }
    }
    mutationVariables = mutationVariables.toString();
    variables = variables.toString();
    //Completing the json templates ("it's actually handled as string ")
    typedefFields = typedefFields + `}`;

    let file = path.join(
      __dirname,
      FILE_PATH_DIR.reactQueryDirectory,
      "/" + componentName + ".tsx"
    );
    console.log(file);
    //Getting the typedefs.hbs template.
    let queryTemplate = fs.readFileSync(
      path.join(__dirname, "../templates/react_query.hbs"),
      "utf8"
    );

    //
    let componentData = {
      pageName: pageName,
      fieldsObj: typedefFields,
      componentName: componentName,
      queryName: queryName,
      title: pageName + "Page",
    };

    //Handlebar compiling of template
    let template = Handlebars.compile(queryTemplate);

    //Attaching the data with Template.
    let finalTemplate = template(componentData);

    fs.writeFileSync(file, finalTemplate, "utf8");
    return true;
  };
}
