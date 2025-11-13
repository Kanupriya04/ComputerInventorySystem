package com.kanupriya.InventoryManagementSystem.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class TransactionRequest {

    @Positive(message = "Product ID must be a required")
    private Long productId;
    @Positive(message = "Quantity must be a required")
    private Integer quantity;

    private Long supplierId; // "IN" for stock in, "OUT" for stock out
    private String description;

}
