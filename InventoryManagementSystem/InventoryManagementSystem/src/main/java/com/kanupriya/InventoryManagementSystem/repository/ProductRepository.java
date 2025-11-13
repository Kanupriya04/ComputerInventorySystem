package com.kanupriya.InventoryManagementSystem.repository;

import com.kanupriya.InventoryManagementSystem.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {


}
