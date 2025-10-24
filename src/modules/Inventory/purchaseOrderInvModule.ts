import { getManager } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

export class PurchaseOrder {
    /**
     * Insert new purchase order into two tables
     */
    async insert(params: any) {
        const entityManager = getManager();
        try {
            const poId = uuidv4();
            
            // Generate PO Number if not provided (e.g., PO-2025-0001)
            const poNumber = params.po_number || await this.generatePONumber(entityManager);

            const result = await entityManager.transaction(async (transactionalEntityManager) => {
                // Calculate totals from order lines
                let subtotal = 0;
                let gstTotal = 0;
                
                if (params.order_lines && Array.isArray(params.order_lines)) {
                    params.order_lines.forEach((line: any) => {
                        const lineSubtotal = (line.ordered_qty || 0) * (line.unit_price || 0);
                        const lineTax = lineSubtotal * ((line.tax_percent || 0) / 100);
                        subtotal += lineSubtotal;
                        gstTotal += lineTax;
                    });
                }

                const discounts = params.discounts || 0;
                const grandTotal = subtotal + gstTotal - discounts;

                // Insert into ps_m_purchase_orders
                const purchaseOrder = {
                    po_id: poId,
                    po_number: poNumber,
                    po_date: params.po_date || null,
                    supplier_id: params.supplier_id,
                    currency: params.currency || 'INR',
                    status: params.status || 'Draft',
                    payment_status: params.payment_status || 'Pending',
                    expected_delivery_date: params.expected_delivery_date || null,
                    notes: params.notes || null,
                    created_by: params.created_by || null,
                };
                await transactionalEntityManager.query(`INSERT INTO ps_m_purchase_orders SET ?`, [purchaseOrder]);

                // Insert into ps_m_t_purchase_order_lines
                if (params.order_lines && Array.isArray(params.order_lines)) {
                    for (let i = 0; i < params.order_lines.length; i++) {
                        const line = params.order_lines[i];
                        const lineData = {
                            po_line_id: uuidv4(),
                            po_id: poId,
                            line_number: i + 1,
                            material_id: line.material_id,
                            ordered_qty: line.ordered_qty,
                            ordered_unit: line.ordered_unit || 'PCS',
                            ordered_qty_in_base: line.ordered_qty_in_base || line.ordered_qty,
                            unit_price: line.unit_price,
                            unit_price_in_base: line.unit_price_in_base || line.unit_price,
                            pack_size_snapshot: line.pack_size_snapshot || null,
                            allow_fractional: line.allow_fractional ?? false,
                            tax_percent: line.tax_percent || 0,
                            received_qty_in_base: 0,
                        };
                        await transactionalEntityManager.query(`INSERT INTO ps_m_t_purchase_order_lines SET ?`, [lineData]);
                    }
                }

                return { 
                    poId, 
                    poNumber,
                    subtotal,
                    gstTotal,
                    discounts,
                    grandTotal
                };
            });

            return result;
        } catch (error) {
            return {
                status: 0,
                err: error
            };
        }
    }

    /**
     * Generate unique PO Number
     */
    async generatePONumber(entityManager: any): Promise<string> {
        const year = new Date().getFullYear();
        const result = await entityManager.query(
            `SELECT po_number FROM ps_m_purchase_orders 
             WHERE po_number LIKE ? 
             ORDER BY po_number DESC LIMIT 1`,
            [`PO-${year}-%`]
        );
        
        let nextNumber = 1;
        if (result.length > 0) {
            const lastPONumber = result[0].po_number;
            const lastNumber = parseInt(lastPONumber.split('-')[2]);
            nextNumber = lastNumber + 1;
        }
        
        return `PO-${year}-${String(nextNumber).padStart(4, '0')}`;
    }

    /**
     * Get purchase order(s) by po_id or all active purchase orders
     */
    async get(poId?: string) {
        const entityManager = getManager();
        try {
            const sql = `
                SELECT 
                    po.id,
                    po.po_id,
                    po.po_number,
                    po.po_date,
                    po.supplier_id,
                    po.currency,
                    po.status,
                    po.payment_status,
                    po.expected_delivery_date,
                    po.notes,
                    po.created_by,
                    po.c_ts,
                    po.u_ts,
                    pol.id AS line_id,
                    pol.po_line_id,
                    pol.line_number,
                    pol.material_id,
                    pol.ordered_qty,
                    pol.ordered_unit,
                    pol.ordered_qty_in_base,
                    pol.unit_price,
                    pol.unit_price_in_base,
                    pol.pack_size_snapshot,
                    pol.allow_fractional,
                    pol.tax_percent,
                    pol.received_qty_in_base
                FROM ps_m_purchase_orders po
                LEFT JOIN ps_m_t_purchase_order_lines pol
                    ON po.po_id = pol.po_id AND pol.is_active = '1'
                WHERE po.is_active = '1' ${poId ? 'AND po.po_id = ?' : ''}
                ORDER BY po.po_date DESC, po.po_number DESC, pol.line_number ASC
            `;
            const params = poId ? [poId] : [];
            const result = await entityManager.query(sql, params);

            if (poId) {
                // Group data for single purchase order
                if (result.length === 0) {
                    return { status: 1, data: null };
                }
                
                const firstRow = result[0];
                const poData: any = {
                    id: firstRow.id,
                    po_id: firstRow.po_id,
                    po_number: firstRow.po_number,
                    po_date: firstRow.po_date,
                    supplier_id: firstRow.supplier_id,
                    currency: firstRow.currency,
                    status: firstRow.status,
                    payment_status: firstRow.payment_status,
                    expected_delivery_date: firstRow.expected_delivery_date,
                    notes: firstRow.notes,
                    created_by: firstRow.created_by,
                    c_ts: firstRow.c_ts,
                    u_ts: firstRow.u_ts,
                    order_lines: [],
                    subtotal: 0,
                    gst_total: 0,
                    grand_total: 0
                };

                // Collect unique order lines and calculate totals
                const lineMap = new Map();

                result.forEach((row: any) => {
                    if (row.po_line_id && !lineMap.has(row.po_line_id)) {
                        const lineSubtotal = (row.ordered_qty || 0) * (row.unit_price || 0);
                        const lineTax = lineSubtotal * ((row.tax_percent || 0) / 100);
                        const lineTotal = lineSubtotal + lineTax;

                        lineMap.set(row.po_line_id, {
                            line_id: row.line_id,
                            po_line_id: row.po_line_id,
                            line_number: row.line_number,
                            material_id: row.material_id,
                            ordered_qty: row.ordered_qty,
                            ordered_unit: row.ordered_unit,
                            ordered_qty_in_base: row.ordered_qty_in_base,
                            unit_price: row.unit_price,
                            unit_price_in_base: row.unit_price_in_base,
                            pack_size_snapshot: row.pack_size_snapshot,
                            allow_fractional: row.allow_fractional,
                            tax_percent: row.tax_percent,
                            received_qty_in_base: row.received_qty_in_base,
                            line_subtotal: lineSubtotal,
                            line_tax: lineTax,
                            line_total: lineTotal
                        });

                        poData.subtotal += lineSubtotal;
                        poData.gst_total += lineTax;
                        poData.grand_total += lineTotal;
                    }
                });

                poData.order_lines = Array.from(lineMap.values());

                return { status: 1, data: poData };
            } else {
                // Group results by po_id to avoid duplicate PO entries
                const groupedResult = result.reduce((acc: any, row: any) => {
                    let po = acc.find((p: any) => p.po_id === row.po_id);
                    
                    if (!po) {
                        po = {
                            id: row.id,
                            po_id: row.po_id,
                            po_number: row.po_number,
                            po_date: row.po_date,
                            supplier_id: row.supplier_id,
                            currency: row.currency,
                            status: row.status,
                            payment_status: row.payment_status,
                            expected_delivery_date: row.expected_delivery_date,
                            notes: row.notes,
                            created_by: row.created_by,
                            c_ts: row.c_ts,
                            u_ts: row.u_ts,
                            lines_count: 0,
                            total_amount: 0
                        };
                        acc.push(po);
                    }
                    
                    // Count unique lines and calculate total
                    if (row.po_line_id && !po[`line_${row.po_line_id}`]) {
                        po[`line_${row.po_line_id}`] = true;
                        po.lines_count++;
                        const lineSubtotal = (row.ordered_qty || 0) * (row.unit_price || 0);
                        const lineTax = lineSubtotal * ((row.tax_percent || 0) / 100);
                        po.total_amount += lineSubtotal + lineTax;
                    }
                    
                    return acc;
                }, []);
                
                // Clean up temporary line tracking properties
                groupedResult.forEach((po: any) => {
                    Object.keys(po).forEach(key => {
                        if (key.startsWith('line_')) {
                            delete po[key];
                        }
                    });
                    po.total_amount = Math.round(po.total_amount * 100) / 100;
                });
                
                return { status: 1, data: groupedResult };
            }
        } catch (error) {
            return {
                status: 0,
                err: error
            };
        }
    }

    /**
     * Update purchase order by po_id across two tables
     */
    async update(params: any, poId: string) {
        const entityManager = getManager();
        try {
            const result = await entityManager.transaction(async (transactionalEntityManager) => {
                // Update ps_m_purchase_orders
                const purchaseOrder: any = {};
                if (params.po_number !== undefined) purchaseOrder.po_number = params.po_number;
                if (params.po_date !== undefined) purchaseOrder.po_date = params.po_date;
                if (params.supplier_id !== undefined) purchaseOrder.supplier_id = params.supplier_id;
                if (params.currency !== undefined) purchaseOrder.currency = params.currency;
                if (params.status !== undefined) purchaseOrder.status = params.status;
                if (params.payment_status !== undefined) purchaseOrder.payment_status = params.payment_status;
                if (params.expected_delivery_date !== undefined) purchaseOrder.expected_delivery_date = params.expected_delivery_date;
                if (params.notes !== undefined) purchaseOrder.notes = params.notes;
                if (params.created_by !== undefined) purchaseOrder.created_by = params.created_by;

                if (Object.keys(purchaseOrder).length > 0) {
                    await transactionalEntityManager.query(
                        `UPDATE ps_m_purchase_orders SET ? WHERE po_id = ? AND is_active = '1'`, 
                        [purchaseOrder, poId]
                    );
                }

                // Update ps_m_t_purchase_order_lines
                if (params.order_lines && Array.isArray(params.order_lines)) {
                    // Soft delete existing lines
                    await transactionalEntityManager.query(
                        `UPDATE ps_m_t_purchase_order_lines SET is_active = '0' WHERE po_id = ? AND is_active = '1'`, 
                        [poId]
                    );
                    
                    // Insert new lines
                    for (let i = 0; i < params.order_lines.length; i++) {
                        const line = params.order_lines[i];
                        const lineData = {
                            po_line_id: uuidv4(),
                            po_id: poId,
                            line_number: i + 1,
                            material_id: line.material_id,
                            ordered_qty: line.ordered_qty,
                            ordered_unit: line.ordered_unit || 'PCS',
                            ordered_qty_in_base: line.ordered_qty_in_base || line.ordered_qty,
                            unit_price: line.unit_price,
                            unit_price_in_base: line.unit_price_in_base || line.unit_price,
                            pack_size_snapshot: line.pack_size_snapshot || null,
                            allow_fractional: line.allow_fractional ?? false,
                            tax_percent: line.tax_percent || 0,
                            received_qty_in_base: line.received_qty_in_base || 0,
                            is_active: '1'
                        };
                        await transactionalEntityManager.query(`INSERT INTO ps_m_t_purchase_order_lines SET ?`, [lineData]);
                    }
                }

                return { poId };
            });

            return result;
        } catch (error) {
            return {
                status: 0,
                err: error
            };
        }
    }

    /**
     * Soft delete purchase order by po_id across two tables
     */
    async delete(poId: string) {
        const entityManager = getManager();
        try {
            const result = await entityManager.transaction(async (transactionalEntityManager) => {
                const is_active = { is_active: '0' };

                // Soft delete in ps_m_purchase_orders
                await transactionalEntityManager.query(
                    `UPDATE ps_m_purchase_orders SET ? WHERE po_id = ? AND is_active = '1'`, 
                    [is_active, poId]
                );

                // Soft delete in ps_m_t_purchase_order_lines
                await transactionalEntityManager.query(
                    `UPDATE ps_m_t_purchase_order_lines SET ? WHERE po_id = ? AND is_active = '1'`, 
                    [is_active, poId]
                );

                return { poId };
            });

            return result;
        } catch (error) {
            return {
                status: 0,
                err: error
            };
        }
    }
}