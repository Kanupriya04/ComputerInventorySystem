package com.kanupriya.InventoryManagementSystem.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.kanupriya.InventoryManagementSystem.enums.TransactionStatus;
import com.kanupriya.InventoryManagementSystem.enums.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;


@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
@JsonIgnoreProperties(ignoreUnknown = true)
public class TransactionDTO {

    private Long id;


    private Integer totalProducts;
    private BigDecimal totalPrice;


    private TransactionType transactionType; // e.g., "SALE", "PURCHASE"


    private TransactionStatus status; // e.g., "PENDING", "COMPLETED", "CANCELLED"


    private String description;


    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt ;


    private UserDTO user;


    private SupplierDTO supplier;


    private ProductDTO product;




}
