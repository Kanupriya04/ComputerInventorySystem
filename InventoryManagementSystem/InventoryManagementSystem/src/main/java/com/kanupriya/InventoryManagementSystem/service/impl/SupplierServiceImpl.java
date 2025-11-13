package com.kanupriya.InventoryManagementSystem.service.impl;

import com.kanupriya.InventoryManagementSystem.dto.Response;
import com.kanupriya.InventoryManagementSystem.dto.SupplierDTO;
import com.kanupriya.InventoryManagementSystem.entity.Supplier;
import com.kanupriya.InventoryManagementSystem.repository.SupplierRepository;
import com.kanupriya.InventoryManagementSystem.service.SupplierService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SupplierServiceImpl implements SupplierService {
    private final SupplierRepository supplierRepository;

    private final ModelMapper modelMapper;

    @Override
    public Response addSupplier(SupplierDTO supplierDTO) {
        Supplier supplierToSave= modelMapper.map(supplierDTO, Supplier.class);
        supplierRepository.save(supplierToSave);
        log.info("Supplier added with name: {}", supplierDTO.getName());
        return Response.builder()
                .status(200)
                .message("Supplier added successfully")
                .build();
    }

    @Override
    public Response getAllSuppliers() {
        List<Supplier> suppliers=supplierRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));

        List<SupplierDTO> supplierDTOS=modelMapper.map(suppliers, new org.modelmapper.TypeToken<List<SupplierDTO>>() {}.getType());

        return Response.builder()
                .status(200)
                .message("Suppliers fetched successfully")
                .suppliers(supplierDTOS)
                .build();
    }

    @Override
    public Response getSupplierById(Long id) {
        Supplier supplier=supplierRepository.findById(id).orElseThrow(()->new RuntimeException("Supplier not found"));

        SupplierDTO supplierDTO=modelMapper.map(supplier, SupplierDTO.class);
        return Response.builder()
                .status(200)
                .message("Supplier fetched successfully")
                .supplier(supplierDTO)
                .build();
    }

    @Override
    public Response updateSupplier(Long id, SupplierDTO supplierDTO) {

        Supplier existingSupplier=supplierRepository.findById(id).orElseThrow(()->new RuntimeException("Supplier not found"));

        if(supplierDTO.getName()!=null)
        {
            existingSupplier.setName(supplierDTO.getName());
        }
        if(supplierDTO.getAddress()!=null)
        {
            existingSupplier.setAddress(supplierDTO.getAddress());
        }

        supplierRepository.save(existingSupplier);
        log.info("Supplier updated with id: {}", id);
        return Response.builder()
                .status(200)
                .message("Supplier updated successfully")
                .build();
    }

    @Override
    public Response deleteSupplier(Long id) {
        supplierRepository.findById(id).orElseThrow(()->new RuntimeException("Supplier not found"));
        supplierRepository.deleteById(id);
        log.info("Supplier deleted with id: {}", id);
        return Response.builder()
                .status(200)
                .message("Supplier deleted successfully")
                .build();
    }
}
