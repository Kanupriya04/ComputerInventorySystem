package com.kanupriya.InventoryManagementSystem.service;

import com.kanupriya.InventoryManagementSystem.dto.Response;
import com.kanupriya.InventoryManagementSystem.dto.SupplierDTO;

public interface SupplierService {

    // Define supplier-related methods here
    Response addSupplier(SupplierDTO supplierDTO);

    Response getAllSuppliers();

    Response getSupplierById(Long id);

    Response updateSupplier(Long id, SupplierDTO supplierDTO);

    Response deleteSupplier(Long id);
}
