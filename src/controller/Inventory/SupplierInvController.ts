import { Request, Response } from 'express';
import { Supplier } from '../../modules/Inventory/supplierInvModule';

const supplier = new Supplier();

export class SupplierController {
    /**
     * Create a new supplier (insert into three tables)
     */
    static insert = async (req: Request, res: Response) => {
        try {
            const params = req.body;

            // Required field validation
            if (!params.supplier_name) {
                return res.status(422).json({
                    message: `Required parameter validation missing 'supplier_name'`
                });
            }

            const result = await supplier.insert(params);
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
                    description: 'Supplier created successfully'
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
     * Read supplier(s) by supplier_id or all active suppliers
     */
    static get = async (req: Request, res: Response) => {
        try {
            const { supplier_id } = req.params;

            const result = await supplier.get(supplier_id);
            if ('status' in result && result.status === 0) {
                const errMsg = 'err' in result ? result.err : 'Unknown error';
                console.error(`Get error: ${errMsg}`);
                return res.status(500).json({
                    error: errMsg || 'GET_FAILED',
                    message: 'Internal Server Error'
                });
            }

            // Handle case when supplier not found
            if (
                supplier_id &&
                'data' in result &&
                result.data === null
            ) {
                return res.status(404).json({
                    message: {
                        code: 'NOT_FOUND',
                        message: 'Not Found',
                        description: 'Supplier not found'
                    }
                });
            }

            return res.status(200).json({
                message: {
                    code: 'SUCCESS',
                    message: 'Success',
                    description: supplier_id ? 'Supplier retrieved successfully' : 'Suppliers retrieved successfully'
                },
                data: 'data' in result ? result.data : null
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
     * Update supplier by supplier_id (updates all three tables)
     */
    static update = async (req: Request, res: Response) => {
        try {
            const params = req.body;
            const { supplier_id } = req.params;

            // Required field validation
            if (!params.supplier_name || !supplier_id) {
                return res.status(422).json({
                    message: `Required parameter validation missing '${!params.supplier_name ? 'supplier_name' : 'supplier_id'}'`
                });
            }

            const result = await supplier.update(params, supplier_id);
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
                    description: 'Supplier updated successfully'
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
     * Delete supplier by supplier_id (soft delete in all three tables)
     */
    static delete = async (req: Request, res: Response) => {
        try {
            const { supplier_id } = req.params;

            if (!supplier_id) {
                return res.status(422).json({
                    message: `Required parameter validation missing 'supplier_id'`
                });
            }

            const result = await supplier.delete(supplier_id);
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
                    description: 'Supplier deleted successfully'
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