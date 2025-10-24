import { Request, Response } from 'express';
import { PurchaseOrder } from '../../modules/Inventory/purchaseOrderInvModule';

const purchaseOrder = new PurchaseOrder();

export class PurchaseOrderController {
    /**
     * Create a new purchase order (insert into two tables)
     */
    static insert = async (req: Request, res: Response) => {
        try {
            const params = req.body;

            // Required field validation
            if (!params.supplier_id) {
                return res.status(422).json({
                    message: `Required parameter validation missing 'supplier_id'`
                });
            }

            if (!params.order_lines || !Array.isArray(params.order_lines) || params.order_lines.length === 0) {
                return res.status(422).json({
                    message: `Required parameter validation missing 'order_lines' or it must be a non-empty array`
                });
            }

            const result = await purchaseOrder.insert(params);
            if ('status' in result && result.status === 0) {
                console.error(`Insert error: ${result.err}`);
                return res.status(500).json({
                    error: result.err || 'INSERT_FAILED',
                    message: 'Internal Server Error'
                });
            }

            return res.status(201).json({
                message: {
                    code: 'SUCCESS',
                    message: 'Success',
                    description: 'Purchase order created successfully'
                },
                data: result
            });
        } catch (error) {
            console.error(`Insert error: ${error}`);
            return res.status(500).json({
                error: error instanceof Error && 'code' in error ? (error as any).code : 'UNKNOWN_ERROR',
                message: 'Internal Server Error'
            });
        }
    };

    /**
     * Read purchase order(s) by po_id or all active purchase orders
     */
    static get = async (req: Request, res: Response) => {
        try {
            const { po_id } = req.params;

            const result = await purchaseOrder.get(po_id);
            if ('status' in result && result.status === 0) {
                console.error(`Get error: ${result.err}`);
                return res.status(500).json({
                    error: result.err || 'GET_FAILED',
                    message: 'Internal Server Error'
                });
            }

            // Handle case when purchase order not found
            if (po_id && result.data === null) {
                return res.status(404).json({
                    message: {
                        code: 'NOT_FOUND',
                        message: 'Not Found',
                        description: 'Purchase order not found'
                    }
                });
            }

            return res.status(200).json({
                message: {
                    code: 'SUCCESS',
                    message: 'Success',
                    description: po_id ? 'Purchase order retrieved successfully' : 'Purchase orders retrieved successfully'
                },
                data: result.data
            });
        } catch (error) {
            console.error(`Get error: ${error}`);
            return res.status(500).json({
                error: error instanceof Error && 'code' in error ? (error as any).code : 'UNKNOWN_ERROR',
                message: 'Internal Server Error'
            });
        }
    };

    /**
     * Update purchase order by po_id (updates both tables)
     */
    static update = async (req: Request, res: Response) => {
        try {
            const params = req.body;
            const { po_id } = req.params;

            // Required field validation
            if (!po_id) {
                return res.status(422).json({
                    message: `Required parameter validation missing 'po_id'`
                });
            }

            const result = await purchaseOrder.update(params, po_id);
            if ('status' in result && result.status === 0) {
                console.error(`Update error: ${'err' in result ? result.err : 'Unknown error'}`);
                return res.status(500).json({
                    error: 'err' in result ? result.err : 'UPDATE_FAILED',
                    message: 'Internal Server Error'
                });
            }

            return res.status(200).json({
                message: {
                    code: 'SUCCESS',
                    message: 'Success',
                    description: 'Purchase order updated successfully'
                },
                data: result
            });
        } catch (error) {
            console.error(`Update error: ${error}`);
            return res.status(500).json({
                error: error instanceof Error && 'code' in error ? (error as any).code : 'UNKNOWN_ERROR',
                message: 'Internal Server Error'
            });
        }
    };

    /**
     * Delete purchase order by po_id (soft delete in both tables)
     */
    static delete = async (req: Request, res: Response) => {
        try {
            const { po_id } = req.params;

            if (!po_id) {
                return res.status(422).json({
                    message: `Required parameter validation missing 'po_id'`
                });
            }

            const result = await purchaseOrder.delete(po_id);
            if ('status' in result && result.status === 0) {
                console.error(`Delete error: ${result.err}`);
                return res.status(500).json({
                    error: result.err || 'DELETE_FAILED',
                    message: 'Internal Server Error'
                });
            }

            return res.status(200).json({
                message: {
                    code: 'SUCCESS',
                    message: 'Success',
                    description: 'Purchase order deleted successfully'
                },
                data: result
            });
        } catch (error) {
            console.error(`Delete error: ${error}`);
            return res.status(500).json({
                error: error instanceof Error && 'code' in error ? (error as any).code : 'UNKNOWN_ERROR',
                message: 'Internal Server Error'
            });
        }
    };
}