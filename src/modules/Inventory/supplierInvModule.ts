import { getManager } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

export class Supplier {
    /**
     * Insert new supplier into three tables
     */
    async insert(params: any) {
        const entityManager = getManager();
        try {
            const supplierId = uuidv4();

            const result = await entityManager.transaction(async (transactionalEntityManager) => {
                // Insert into ps_m_suppliers
                const supplier = {
                    supplier_id: supplierId,
                    supplier_code: params.supplier_code || null,
                    supplier_name: params.supplier_name,    
                    company_name: params.company_name,
                    tax_registration_number: params.tax_registration_number || null,
                    tax_registration_country: params.tax_registration_country || null,
                    gst_number: params.gst_number,
                    currency: params.currency || 'INR',
                    status: params.status || 'Active',
                    default_lead_time_days: params.default_lead_time_days || null,
                    preferred_payment_terms: params.preferred_payment_terms || null,
                    attachments: params.attachments ? JSON.stringify(params.attachments) : null,
                    created_by: params.created_by || null,
                    business_id: params.business_id || null,
                    outlet_id: params.outlet_id || null,
                };
                let supplier_res = await transactionalEntityManager.query(`INSERT INTO ps_m_suppliers SET ?`, [supplier]);

                // Insert into ps_m_t_supplier_contacts (if provided)
                if (params.contacts && Array.isArray(params.contacts)) {
                    for (const contact of params.contacts) {
                        const contactData = {
                            supplier_id: supplier_res.insertId,
                            primary_contact_name: contact.primary_contact_name || null,
                            primary_contact_phone: contact.primary_contact_phone || null,
                            primary_contact_email: contact.primary_contact_email || null,
                            address_line1: contact.address_line1 || null,
                            address_line2: contact.address_line2 || null,
                            city: contact.city || null,
                            state: contact.state || null,
                            pincode: contact.pincode || null,
                            country: contact.country || null,
                            status: contact.status || 'Active',
                            avg_lead_time: contact.avg_lead_time || null,
                            percent_delivery: contact.percent_delivery || null,
                            is_primary: contact.is_primary ?? false,
                        };
                        await transactionalEntityManager.query(`INSERT INTO ps_m_t_supplier_contacts SET ?`, [contactData]);
                    }
                }

                // Insert into ps_m_t_supplier_materials (if provided)
                if (params.materials && Array.isArray(params.materials)) {
                    for (const material of params.materials) {
                        const materialData = {
                            supplier_id: supplier_res.insertId,
                            material_id: material.material_id || null,
                            category_id: material.category_id || null,
                            supplier_sku: material.supplier_sku || null,
                            raw_material_name: material.raw_material_name || null,
                            category_name: material.category_name || null,
                            pack_unit: material.pack_unit || null,
                            pack_size: material.pack_size || null,
                            price_per_pack: material.price_per_pack || null,
                            gst_percent: material.gst_percent || null,
                            min_order_qty: material.min_order_qty || null,
                            lead_time_days: material.lead_time_days || null,
                        };
                        await transactionalEntityManager.query(`INSERT INTO ps_m_t_supplier_materials SET ?`, [materialData]);
                    }
                }

                return { supplierId };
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
     * Get supplier(s) by supplier_id or all active suppliers
     * Uses separate queries for better performance and cleaner code
     */
    async get(supplierId?: string) {
        const entityManager = getManager();
        try {
            if (supplierId) {
                // Single supplier with full details
                return await this.getSingleSupplier(entityManager, supplierId);
            } else {
                // All suppliers with full details
                return await this.getAllSuppliers(entityManager);
            }
        } catch (error) {
            return {
                status: 0,
                err: error
            };
        }
    }

    /**
     * Get single supplier with all details
     */
    private async getSingleSupplier(entityManager: any, supplierId: string) {
        // Query 1: Get supplier basic info
        const supplierQuery = `
            SELECT 
                id,
                supplier_id,
                supplier_name,
                company_name,
                supplier_code,
                tax_registration_number,
                tax_registration_country,
                gst_number,
                currency,
                status,
                default_lead_time_days,
                preferred_payment_terms,
                attachments,
                created_by,
                business_id,
                outlet_id,
                c_ts,
                u_ts
            FROM ps_m_suppliers
            WHERE supplier_id = ? AND is_active = '1'
        `;
        const suppliers = await entityManager.query(supplierQuery, [supplierId]);
        
        if (suppliers.length === 0) {
            return { status: 1, data: null };
        }

        const supplierData = suppliers[0];

        // Query 2: Get all contacts for this supplier (using numeric id)
        const contactsQuery = `
            SELECT 
                id AS contact_id,
                primary_contact_name,
                primary_contact_phone,
                primary_contact_email,
                address_line1,
                address_line2,
                city,
                state,
                pincode,
                country,
                status,
                avg_lead_time,
                percent_delivery,
                is_primary
            FROM ps_m_t_supplier_contacts
            WHERE supplier_id = ? AND is_active = '1'
            ORDER BY is_primary DESC
        `;
        const contacts = await entityManager.query(contactsQuery, [supplierData.id]);

        // Query 3: Get all materials for this supplier (using numeric id)
        const materialsQuery = `
            SELECT 
                sm.id,
                sm.supplier_id,
                sm.material_id,
                sm.category_id,
                sm.supplier_sku,
                sm.raw_material_name,
                sm.category_name,
                sm.pack_unit,
                sm.pack_size,
                sm.price_per_pack,
                sm.gst_percent,
                sm.min_order_qty,
                sm.lead_time_days,
                m.name AS material_name
            FROM ps_m_t_supplier_materials sm
            LEFT JOIN ps_m_materials m ON sm.material_id = m.id AND m.is_active = '1'
            WHERE sm.supplier_id = ? AND sm.is_active = '1'
        `;
        const materials = await entityManager.query(materialsQuery, [supplierData.id]);

        // Combine all data
        return {
            status: 1,
            data: {
                ...supplierData,
                contacts: contacts,
                materials: materials
            }
        };
    }

    /**
     * Get all suppliers with full details using separate queries
     */
    private async getAllSuppliers(entityManager: any) {
        // Query 1: Get all suppliers
        const suppliersQuery = `
            SELECT 
                id,
                supplier_id,
                supplier_name,
                company_name,
                supplier_code,
                tax_registration_number,
                tax_registration_country,
                gst_number,
                currency,
                status,
                default_lead_time_days,
                preferred_payment_terms,
                created_by,
                business_id,
                outlet_id,
                c_ts,
                u_ts
            FROM ps_m_suppliers
            WHERE is_active = '1'
            ORDER BY supplier_name
        `;
        const suppliers = await entityManager.query(suppliersQuery);

        if (suppliers.length === 0) {
            return { status: 1, data: [] };
        }

        // Get all supplier IDs (numeric IDs)
        const supplierIds = suppliers.map((s: any) => s.id);
        console.log(supplierIds, "supplierIds");

        // Query 2: Get all contacts for all suppliers
        const contactsQuery = `
            SELECT 
                supplier_id,
                id AS contact_id,
                primary_contact_name,
                primary_contact_phone,
                primary_contact_email,
                address_line1,
                address_line2,
                city,
                state,
                pincode,
                country,
                status AS contact_status,
                avg_lead_time,
                percent_delivery,
                is_primary
            FROM ps_m_t_supplier_contacts
            WHERE supplier_id IN (?) AND is_active = '1'
            ORDER BY supplier_id, is_primary DESC
        `;
        const contacts = await entityManager.query(contactsQuery, [supplierIds]);

        // Query 3: Get all materials for all suppliers
        const materialsQuery = `
            SELECT 
                sm.supplier_id,
                sm.material_id,
                sm.category_id,
                sm.supplier_sku,
                sm.raw_material_name,
                sm.category_name,
                sm.pack_unit,
                sm.pack_size,
                sm.price_per_pack,
                sm.gst_percent,
                sm.min_order_qty,
                sm.lead_time_days,
                m.name AS material_name
            FROM ps_m_t_supplier_materials sm
            LEFT JOIN ps_m_materials m ON sm.material_id = m.id AND m.is_active = '1'
            WHERE sm.supplier_id IN (?) AND sm.is_active = '1'
        `;
        const materials = await entityManager.query(materialsQuery, [supplierIds]);
        
        console.log(materials, "materials");
        console.log(contacts, "contacts");
        console.log(suppliers, "suppliers");

        // Group contacts by supplier_id (numeric ID)
        const contactsBySupplier = contacts.reduce((acc: any, contact: any) => {
            if (!acc[contact.supplier_id]) {
                acc[contact.supplier_id] = [];
            }
            acc[contact.supplier_id].push(contact);
            return acc;
        }, {});

        // Group materials by supplier_id (numeric ID)
        const materialsBySupplier = materials.reduce((acc: any, material: any) => {
            if (!acc[material.supplier_id]) {
                acc[material.supplier_id] = [];
            }
            acc[material.supplier_id].push(material);
            return acc;
        }, {});

        // Combine all data - Use supplier.id (numeric) to match with grouped data
        const result = suppliers.map((supplier: any) => {
            const supplierContacts = contactsBySupplier[supplier.id] || [];
            const supplierMaterials = materialsBySupplier[supplier.id] || [];
            
            // Find primary contact
            const primaryContact = supplierContacts.find((c: any) => c.is_primary);

            return {
                supplier_id: supplier.supplier_id,
                supplier_name: supplier.supplier_name,
                company_name: supplier.company_name,
                supplier_code: supplier.supplier_code,
                tax_registration_number: supplier.tax_registration_number,
                gst_number: supplier.gst_number,
                currency: supplier.currency,
                status: supplier.status,
                business_id: supplier.business_id,
                outlet_id: supplier.outlet_id,
                created_by: supplier.created_by,
                c_ts: supplier.c_ts,
                u_ts: supplier.u_ts,
                primary_contact: primaryContact ? {
                    name: primaryContact.primary_contact_name,
                    phone: primaryContact.primary_contact_phone,
                    email: primaryContact.primary_contact_email,
                    address_line1: primaryContact.address_line1,
                    address_line2: primaryContact.address_line2,
                    city: primaryContact.city,
                    state: primaryContact.state,
                    status: primaryContact.contact_status,
                    avg_lead_time: primaryContact.avg_lead_time,
                    percent_delivery: primaryContact.percent_delivery,
                    is_primary: primaryContact.is_primary
                } : null,
                contacts: supplierContacts,
                materials: supplierMaterials,
                materials_count: supplierMaterials.length
            };
        });
        
        console.log(result, "result");
        return { status: 1, data: result };
    }

    /**
     * Update supplier by supplier_id across three tables
     */
    async update(params: any, supplierId: string) {
        const entityManager = getManager();
        try {
            const result = await entityManager.transaction(async (transactionalEntityManager) => {
                // First get the numeric id for this supplier
                const supplierQuery = `SELECT id FROM ps_m_suppliers WHERE supplier_id = ? AND is_active = '1'`;
                const supplierResult = await transactionalEntityManager.query(supplierQuery, [supplierId]);
                
                if (supplierResult.length === 0) {
                    throw new Error('Supplier not found');
                }
                
                const numericSupplierId = supplierResult[0].id;

                // Update ps_m_suppliers
                const supplier: any = {
                    supplier_name: params.supplier_name
                };
                if (params.supplier_code !== undefined) supplier.supplier_code = params.supplier_code;
                if (params.company_name !== undefined) supplier.company_name = params.company_name;
                if (params.tax_registration_number !== undefined) supplier.tax_registration_number = params.tax_registration_number;
                if (params.tax_registration_country !== undefined) supplier.tax_registration_country = params.tax_registration_country;
                if (params.gst_number !== undefined) supplier.gst_number = params.gst_number;
                if (params.currency !== undefined) supplier.currency = params.currency;
                if (params.status !== undefined) supplier.status = params.status;
                if (params.default_lead_time_days !== undefined) supplier.default_lead_time_days = params.default_lead_time_days;
                if (params.preferred_payment_terms !== undefined) supplier.preferred_payment_terms = params.preferred_payment_terms;
                if (params.attachments !== undefined) supplier.attachments = params.attachments ? JSON.stringify(params.attachments) : null;
                if (params.created_by !== undefined) supplier.created_by = params.created_by;
                if (params.business_id !== undefined) supplier.business_id = params.business_id;
                if (params.outlet_id !== undefined) supplier.outlet_id = params.outlet_id;

                await transactionalEntityManager.query(`UPDATE ps_m_suppliers SET ? WHERE supplier_id = ? AND is_active = '1'`, [supplier, supplierId]);

                // Update or insert ps_m_t_supplier_contacts
                if (params.contacts && Array.isArray(params.contacts)) {
                    // Soft delete existing contacts (using numeric id)
                    await transactionalEntityManager.query(`UPDATE ps_m_t_supplier_contacts SET is_active = '0' WHERE supplier_id = ? AND is_active = '1'`, [numericSupplierId]);
                    // Insert new contacts
                    for (const contact of params.contacts) {
                        const contactData = {
                            supplier_id: numericSupplierId,
                            primary_contact_name: contact.primary_contact_name || null,
                            primary_contact_phone: contact.primary_contact_phone || null,
                            primary_contact_email: contact.primary_contact_email || null,
                            address_line1: contact.address_line1 || null,
                            address_line2: contact.address_line2 || null,
                            city: contact.city || null,
                            state: contact.state || null,
                            pincode: contact.pincode || null,
                            country: contact.country || null,
                            status: contact.status || 'Active',
                            avg_lead_time: contact.avg_lead_time || null,
                            percent_delivery: contact.percent_delivery || null,
                            is_primary: contact.is_primary ?? false,
                            is_active: '1'
                        };
                        await transactionalEntityManager.query(`INSERT INTO ps_m_t_supplier_contacts SET ?`, [contactData]);
                    }
                }

                // Update or insert ps_m_t_supplier_materials
                if (params.materials && Array.isArray(params.materials)) {
                    // Soft delete existing materials (using numeric id)
                    await transactionalEntityManager.query(`UPDATE ps_m_t_supplier_materials SET is_active = '0' WHERE supplier_id = ? AND is_active = '1'`, [numericSupplierId]);
                    // Insert new materials
                    for (const material of params.materials) {
                        const materialData = {
                            supplier_id: numericSupplierId,
                            material_id: material.material_id,
                            supplier_sku: material.supplier_sku || null,
                            raw_material_name: material.raw_material_name || null,
                            category_name: material.category_name || null,
                            pack_unit: material.pack_unit || null,
                            pack_size: material.pack_size || null,
                            price_per_pack: material.price_per_pack || null,
                            gst_percent: material.gst_percent || null,
                            min_order_qty: material.min_order_qty || null,
                            lead_time_days: material.lead_time_days || null,
                            is_active: '1'
                        };
                        await transactionalEntityManager.query(`INSERT INTO ps_m_t_supplier_materials SET ?`, [materialData]);
                    }
                }

                return { supplierId };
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
     * Soft delete supplier by supplier_id across three tables
     */
    async delete(supplierId: string) {
        const entityManager = getManager();
        try {
            const result = await entityManager.transaction(async (transactionalEntityManager) => {
                // First get the numeric id for this supplier
                const supplierQuery = `SELECT id FROM ps_m_suppliers WHERE supplier_id = ? AND is_active = '1'`;
                const supplierResult = await transactionalEntityManager.query(supplierQuery, [supplierId]);
                
                if (supplierResult.length === 0) {
                    throw new Error('Supplier not found');
                }
                
                const numericSupplierId = supplierResult[0].id;
                const is_active = { is_active: '0' };

                // Soft delete in ps_m_suppliers
                await transactionalEntityManager.query(`UPDATE ps_m_suppliers SET ? WHERE supplier_id = ? AND is_active = '1'`, [is_active, supplierId]);

                // Soft delete in ps_m_t_supplier_contacts (using numeric id)
                await transactionalEntityManager.query(`UPDATE ps_m_t_supplier_contacts SET ? WHERE supplier_id = ? AND is_active = '1'`, [is_active, numericSupplierId]);

                // Soft delete in ps_m_t_supplier_materials (using numeric id)
                await transactionalEntityManager.query(`UPDATE ps_m_t_supplier_materials SET ? WHERE supplier_id = ? AND is_active = '1'`, [is_active, numericSupplierId]);

                return { supplierId };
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