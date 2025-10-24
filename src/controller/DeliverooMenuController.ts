import { Request, Response } from "express";
import { DeliverooMenuService } from "../service/Deliveroo/DeliverooMenuService";
import { Product } from "../modules/ProductModule";
import { WebSocketModule } from "../modules/WebSocketModel";

export default class DeliverooMenuController {
  private menuService: DeliverooMenuService;
  private productModel: Product;
  private webSocketModule: WebSocketModule;

  constructor() {
    this.menuService = new DeliverooMenuService();
    this.productModel = new Product();
    this.webSocketModule = new WebSocketModule();
  }

  // Handle order events webhook
  uploadMenu = async (req: Request, res: Response) => {
    try {
      let { business_id, outlet_id, menu_ids } = req.body;
      // menu_ids = [];
      // Get all products based on menu_ids or all active products
      let products = [];

      if (menu_ids && menu_ids.length > 0) {
        // Get specific products by menu_ids
        for (const menuId of menu_ids) {
          const id = { business_id, outlet_id, id: menuId };
          const product = await this.productModel.get(id);
          if (product) products.push(product[0]);
        }
      } else {
        // Get all active products for the business/outlet
        // products = await this.productModel.getAllActiveProducts(
        //   business_id,
        //   outlet_id
        // );
      }

      console.log(
        menu_ids,
        products,
        ">>>>>>>>>>>>><<<<<<<<<<<<<<<MMMMMMMMMMMMMMMM"
      );

      // Transform products to Deliveroo menu format
      const menu_data = this.generateDeliverooMenu(
        products,
        business_id,
        outlet_id
      );

      const result = await this.menuService.uploadMenuToDeliveroo(menu_data);
      res.json(result);
    } catch (error: any) {
      console.log(error);
      res.status(500).json({ error: error.message });
    }
  };

  // Helper method to generate Deliveroo menu from products
  private generateDeliverooMenu(
    products: any[],
    business_id: number,
    outlet_id: number
  ) {
    // Group products by categories
    const categorizedProducts = this.groupProductsByCategory(products);

    // Generate categories
    const categories = this.createCategories(categorizedProducts);

    // Generate items
    const items = this.createItems(products);

    // Generate modifier groups (for variations)
    const modifier_groups = this.createModifierGroups(products);

    // Generate mealtimes
    const mealtimes = this.createMealtimes(categories.map((cat) => cat.id));

    // Extract dietary types
    const dietary_types = this.extractDietaryTypes(products);
    console.log(categories);
    console.log(mealtimes);
    console.log(dietary_types);
    console.log(modifier_groups);
    console.log({
      menu: {
        categories,
        mealtimes,
        items,
        modifier_groups,
        dietary_types,
      },
      site_ids: ["0d87a383-53ea-495e-bc89-8b06a5602a78"], //[this.getSiteIdForOutlet(outlet_id)], // Get site ID based on outlet
      name: `Business_${business_id}_Outlet_${outlet_id}_Menu_${Date.now()}`,
    });
    return {
      menu: {
        categories,
        mealtimes,
        items,
        modifier_groups,
        dietary_types,
      },
      site_ids: ["0d87a383-53ea-495e-bc89-8b06a5602a78"], //[this.getSiteIdForOutlet(outlet_id)], // Get site ID based on outlet
      name: `Business_${business_id}_Outlet_${outlet_id}_Menu_${Date.now()}`,
    };
  }

  // Group products by main category and sub-category
  private groupProductsByCategory(products: any[]) {
    const grouped: any = {};

    products.forEach((product) => {
      if (!this.isProductActive(product)) return;

      const mainCat = product.main_cat_name || "Other";
      const subCat = product.cat_name || "General";

      if (!grouped[mainCat]) {
        grouped[mainCat] = {};
      }

      if (!grouped[mainCat][subCat]) {
        grouped[mainCat][subCat] = [];
      }

      grouped[mainCat][subCat].push(product);
    });

    return grouped;
  }

  // Create Deliveroo categories
  private createCategories(categorizedProducts: any) {
    const categories: any[] = [];

    Object.entries(categorizedProducts).forEach(
      ([mainCat, subCategories]: [string, any]) => {
        Object.entries(subCategories).forEach(
          ([subCat, products]: [string, any]) => {
            const categoryId = this.generateCategoryId(mainCat, subCat);
            const itemIds = products.map((p: any) => this.generateItemId(p.id));

            categories.push({
              name: { en: subCat },
              description: { en: `${mainCat} - ${subCat}` },
              id: categoryId,
              item_ids: itemIds,
            });
          }
        );
      }
    );

    return categories;
  }

  // Create Deliveroo items
  private createItems(products: any[]) {
    return products
      .filter((product) => this.isProductActive(product))
      .map((product) => this.transformProductToItem(product));
  }

  // Transform single product to Deliveroo item
  private transformProductToItem(product: any) {
    const baseItem = {
      name: { en: product.prod_name },
      description: {
        en: product.description || `Delicious ${product.prod_name}`,
      },
      price_info: { price: this.convertPriceToFractional(product.price) },
      is_eligible_as_replacement: true,
      is_eligible_for_substitution: true,
      is_returnable: false,
      contains_alcohol: this.checkAlcohol(product),
      id: this.generateItemId(product.id),
      tax_rate: product.is_taxable === "1" ? "20" : "0",
      operational_name: product.prod_name,
      plu: product.id.toString(),
      modifier_group_ids: [] as string[],
    };

    // Add variations if available
    if (product.variation_list && product.variation_list !== "") {
      baseItem.modifier_group_ids.push(
        this.generateVariationGroupId(product.id)
      );
    }

    // Add addon groups if enabled
    if (product.is_addon_group_enabled === "1" && product.addonGroup) {
      baseItem.modifier_group_ids.push(this.generateAddonGroupId(product.id));
    }

    // Add image if available
    if (product.product_img) {
      (baseItem as any).image = { url: product.product_img };
    }

    // Add special notes to description
    if (product.spl_notes) {
      baseItem.description.en += ` - ${product.spl_notes}`;
    }

    return baseItem;
  }

  // Create modifier groups for variations and addons
  private createModifierGroups(products: any[]) {
    const modifierGroups: any[] = [];

    products.forEach((product) => {
      if (!this.isProductActive(product)) return;

      // Handle variations
      if (product.variation_list && product.variation_list !== "") {
        try {
          const variations = JSON.parse(product.variation_list);
          if (variations && variations.length > 0) {
            modifierGroups.push(
              this.createVariationModifierGroup(product, variations)
            );
          }
        } catch (error) {
          console.warn(
            `Invalid variation_list for product ${product.id}:`,
            error
          );
        }
      }

      // Handle addon groups
      if (product.is_addon_group_enabled === "1" && product.addonGroup) {
        try {
          const addons = JSON.parse(product.addonGroup);
          if (addons && addons.length > 0) {
            modifierGroups.push(this.createAddonModifierGroup(product, addons));
          }
        } catch (error) {
          console.warn(`Invalid addonGroup for product ${product.id}:`, error);
        }
      }
    });

    return modifierGroups;
  }

  // Create variation modifier group
  private createVariationModifierGroup(product: any, variations: any[]) {
    return {
      id: this.generateVariationGroupId(product.id),
      name: { en: `${product.prod_name} Size` },
      description: { en: `Choose size for ${product.prod_name}` },
      type: "single_choice",
      min_selections: 1,
      max_selections: 1,
      modifier_options: variations.map((variation) => ({
        id: this.generateVariationOptionId(product.id, variation.id),
        name: { en: variation.name },
        description: { en: `${variation.name} size` },
        price_info: { price: this.convertPriceToFractional(variation.price) },
        operational_name: variation.name,
        plu: `${product.id}_${variation.id}`,
        tax_rate: product.is_taxable === "1" ? "20" : "0",
        is_eligible_as_replacement: true,
        is_eligible_for_substitution: true,
        contains_alcohol: this.checkAlcohol(product),
      })),
    };
  }

  // Create addon modifier group
  private createAddonModifierGroup(product: any, addons: any[]) {
    return {
      id: this.generateAddonGroupId(product.id),
      name: { en: `${product.prod_name} Add-ons` },
      description: { en: `Choose add-ons for ${product.prod_name}` },
      type: "multiple_choice",
      min_selections: 0,
      max_selections: addons.length,
      modifier_options: addons.map((addon) => ({
        id: this.generateAddonOptionId(product.id, addon.id),
        name: { en: addon.name },
        description: { en: addon.description || `${addon.name} add-on` },
        price_info: { price: this.convertPriceToFractional(addon.price) },
        operational_name: addon.name,
        plu: `${product.id}_addon_${addon.id}`,
        tax_rate: product.is_taxable === "1" ? "20" : "0",
        is_eligible_as_replacement: true,
        is_eligible_for_substitution: true,
        contains_alcohol: false,
      })),
    };
  }

  // Create mealtimes
  private createMealtimes(categoryIds: string[]) {
    return [
      {
        name: { en: "All Day" },
        description: { en: "Available all day" },
        image: { url: "https://via.placeholder.com/600x400" },
        category_ids: categoryIds,
        id: "all_day",
        schedule: this.createDefaultSchedule(),
      },
    ];
  }

  // Create default schedule (8 AM to 11 PM, Monday to Sunday)
  private createDefaultSchedule() {
    const schedule = [];
    for (let day = 1; day <= 6; day++) {
      schedule.push({
        day_of_week: day,
        time_periods: [{ start: "08:00:00", end: "23:00:00" }],
      });
    }
    return schedule;
  }

  // Extract dietary types
  private extractDietaryTypes(products: any[]) {
    const dietaryTypes = new Set<string>();

    products.forEach((product) => {
      if (product.type === "Beverages" && !this.checkAlcohol(product)) {
        dietaryTypes.add("vegetarian");
      }

      // Add more dietary classification logic
      const productName = product.prod_name; //.toLowerCase();
      /*  if (productName.includes("vegan")) {
        dietaryTypes.add("vegan");
      }

      if (productName.includes("gluten free")) {
        dietaryTypes.add("gluten_free");
      }

      if (productName.includes("halal")) {
        dietaryTypes.add("halal");
      } */
    });

    return Array.from(dietaryTypes);
  }

  // Utility methods
  private isProductActive(product: any): boolean {
    return (
      product.is_active === "1" &&
      product.is_enable === "1" &&
      product.is_enable_online === "1"
    );
  }

  private generateCategoryId(mainCat: string, subCat: string): string {
    return `${mainCat}_${subCat}`; //.toLowerCase().replace(/[^a-z0-9]/g, "_");
  }

  private generateItemId(productId: number): string {
    return `item_${productId}`;
  }

  private generateVariationGroupId(productId: number): string {
    return `variation_group_${productId}`;
  }

  private generateVariationOptionId(
    productId: number,
    variationId: number
  ): string {
    return `variation_${productId}_${variationId}`;
  }

  private generateAddonGroupId(productId: number): string {
    return `addon_group_${productId}`;
  }

  private generateAddonOptionId(productId: number, addonId: number): string {
    return `addon_${productId}_${addonId}`;
  }

  private convertPriceToFractional(priceString: string): number {
    const price = parseFloat(priceString);
    return Math.round(price * 100); // Convert £50.00 to 5000 pence
  }

  private checkAlcohol(product: any): boolean {
    const alcoholKeywords = [
      "beer",
      "wine",
      "whiskey",
      "vodka",
      "rum",
      "gin",
      "cocktail",
      "alcohol",
    ];
    const productName = product.prod_name; //.toLowerCase();
    return false; //alcoholKeywords.some((keyword) => productName.includes(keyword));
  }

  private getSiteIdForOutlet(outletId: number): string {
    // Map outlet IDs to Deliveroo site IDs
    const siteMapping: { [key: number]: string } = {
      1: "0d87a383-53ea-495e-bc89-8b06a5602a78",
      2: "another-site-id-here",
      // Add more mappings as needed
    };

    return siteMapping[outletId] || "default-site-id";
  }
  handleMenuEvents = async (req: Request, res: Response) => {
    try {
      const event = req.body;
      console.log("Deliveroo menu event received:", event);
      console.log(event.body.menu_upload_result.site_ids, "siteidsssss");
      console.log(event.body.menu_upload_result.errors, "errors");
      // Handle menu synchronization
      await this.handleMenuSync(event.body);

      res.status(200).json({ message: "Menu event processed successfully" });
    } catch (error: any) {
      console.error("Error handling menu event:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };

  // Upload menu to Deliveroo
  uploadMenutest = async (req: Request, res: Response) => {
    try {
      let id = {
        business_id: req.body.business_id,
        outlet_id: req.body.outlet_id,
        id: 1439,
      };
      let product = await this.productModel.get(id);
      console.log(
        req.body.menu_ids,
        product,
        ">>>>>>>>>>>>><<<<<<<<<<<<<<<MMMMMMMMMMMMMMMM"
      );
      let menu_data = {
        menu: {
          categories: [
            {
              name: { en: "starters" },
              description: { en: "Main dishes" },
              id: "mains_category",
              item_ids: ["veg_biryani", "paneer_curry"],
            },
            {
              name: { en: "Beverages" },
              description: { en: "Drinks and beverages" },
              id: "beverages_category",
              item_ids: ["orange_juice"],
            },
          ],
          mealtimes: [
            {
              name: { en: "Lunch" },
              description: { en: "Lunch menu" },
              image: { url: "https://via.placeholder.com/600x400" },
              category_ids: ["mains_category", "beverages_category"],
              id: "lunch",
              schedule: [
                {
                  day_of_week: 1,
                  time_periods: [{ start: "11:00:00", end: "15:00:00" }],
                },
                {
                  day_of_week: 2,
                  time_periods: [{ start: "11:00:00", end: "15:00:00" }],
                },
                {
                  day_of_week: 3,
                  time_periods: [{ start: "11:00:00", end: "15:00:00" }],
                },
                {
                  day_of_week: 4,
                  time_periods: [{ start: "11:00:00", end: "15:00:00" }],
                },
                {
                  day_of_week: 5,
                  time_periods: [{ start: "11:00:00", end: "15:00:00" }],
                },
              ],
            },
          ],
          items: [
            {
              name: { en: "Veg Biryani" },
              description: {
                en: "Delicious vegetarian biryani with aromatic spices",
              },
              price_info: { price: 850 },
              is_eligible_as_replacement: true,
              is_eligible_for_substitution: true,
              is_returnable: false,
              contains_alcohol: false,
              id: "veg_biryani",
              tax_rate: "0",
              operational_name: "Veg Biryani",
              plu: "P1001",
              modifier_group_ids: [],
            },
            {
              name: { en: "Paneer Curry" },
              description: { en: "Rich and creamy paneer curry" },
              price_info: { price: 750 },
              is_eligible_as_replacement: true,
              is_eligible_for_substitution: true,
              is_returnable: false,
              contains_alcohol: false,
              id: "paneer_curry",
              tax_rate: "0",
              operational_name: "Paneer Curry",
              plu: "P1002",
              modifier_group_ids: [],
            },
            {
              name: { en: "Fresh Orange Juice" },
              description: { en: "Freshly squeezed orange juice" },
              price_info: { price: 250 },
              is_eligible_as_replacement: true,
              is_eligible_for_substitution: true,
              is_returnable: false,
              contains_alcohol: false,
              id: "orange_juice",
              tax_rate: "0",
              operational_name: "Orange Juice",
              plu: "P1003",
              modifier_group_ids: [],
            },
          ],
          modifier_groups: [],
          dietary_types: ["vegetarian"],
        },
        site_ids: ["0d87a383-53ea-495e-bc89-8b06a5602a78"],
        name: "POS_Test_Menu1",
      };

      const result = await this.menuService.uploadMenuToDeliveroo(menu_data);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  // Update item availability
  updateItemAvailability = async (req: Request, res: Response) => {
    try {
      const { menuId, isAvailable } = req.body;
      const result = await this.menuService.updateItemAvailability(
        menuId,
        req.params.itemId,
        isAvailable
      );
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  private async handleMenuSync(menuData: any) {
    console.log("Menu sync event:", menuData);
    // Handle menu synchronization
  }
}
