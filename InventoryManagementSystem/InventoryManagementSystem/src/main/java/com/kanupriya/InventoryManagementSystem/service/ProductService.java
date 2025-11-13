package com.kanupriya.InventoryManagementSystem.service;

import com.kanupriya.InventoryManagementSystem.dto.ProductDTO;
import com.kanupriya.InventoryManagementSystem.dto.Response;
import org.springframework.web.multipart.MultipartFile;

public interface ProductService {

    // Define product-related methods here

    Response saveProduct(ProductDTO productDTO, MultipartFile imageFile);

    Response updateProduct(ProductDTO productDTO, MultipartFile imageFile);

    Response getAllProducts();

    Response getProductById(Long id);



    Response deleteProduct(Long id);

}
