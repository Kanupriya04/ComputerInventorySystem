package com.kanupriya.InventoryManagementSystem.repository;


import com.kanupriya.InventoryManagementSystem.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import javax.swing.*;

//Spring Boot / Spring Data JPA me Repository ek layer hoti hai jo database ke saath interact karti hai. Iska kaam hota hai:
//
//Database me insert (save), read (find), update, aur delete operations perform karna.
//
//Queries likhne ki zarurat kam karna, kyunki Spring Data JPA aapke liye common methods ready-made provide karta hai.
public interface CategoryRepository extends JpaRepository<Category, Long> {




}
