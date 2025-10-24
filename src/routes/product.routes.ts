import { Router } from "express";
import ProductController from "../controller/ProductController";
const productRouter = Router();

productRouter.post("/insert", ProductController.insert);
productRouter.post("/insert_generic", ProductController.insert_generic);
productRouter.post("/product_review", ProductController.product_review);
productRouter.put(
  "/kot_category_item_view",
  ProductController.kot_category_item_view
);
productRouter.get("/", ProductController.get);
productRouter.post("/list_all", ProductController.list_all);
productRouter.get("/:id", ProductController.get);
productRouter.put("/update/:id", ProductController.productUpdate);
// *
productRouter.put(
  "/product_review/:id",
  ProductController.product_review_update
);
productRouter.put("/update_prod_price/:id", ProductController.updateProdPrice);
productRouter.put("/update", ProductController.update);
productRouter.delete("/delete/:id", ProductController.deleteProd);
productRouter.delete("/deleteItem", ProductController.delete);

export default productRouter;
