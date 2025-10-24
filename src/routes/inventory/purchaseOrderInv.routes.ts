import { Router } from 'express';
import { PurchaseOrderController } from '../../controller/Inventory/purchaseOrderInvController';

const router = Router();

/**
 * Purchase Order Routes
 */

// Create new purchase order
router.post('/', PurchaseOrderController.insert);

// Get all active purchase orders
router.get('/', PurchaseOrderController.get);

// Get single purchase order by po_id
router.get('/:po_id', PurchaseOrderController.get);

// Update purchase order by po_id
router.put('/:po_id', PurchaseOrderController.update);

// Delete purchase order by po_id (soft delete)
router.delete('/:po_id', PurchaseOrderController.delete);

export default router;