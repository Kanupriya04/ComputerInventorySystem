package com.kanupriya.InventoryManagementSystem.entity;

import com.kanupriya.InventoryManagementSystem.enums.TransactionStatus;
import com.kanupriya.InventoryManagementSystem.enums.TransactionType;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name="transactions")
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    private Integer totalProducts;
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    private TransactionType transactionType; // e.g., "SALE", "PURCHASE"

    @Enumerated(EnumType.STRING)
    private TransactionStatus status; // e.g., "PENDING", "COMPLETED", "CANCELLED"
    @NotBlank(message = "Transaction date is required")

    private String description;


    private LocalDateTime updatedAt ;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (this.createdAt == null) this.createdAt = now;
        if (this.updatedAt == null) this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    @Override
    public String toString() {
        return "Transaction{" +
                "createdAt=" + createdAt +
                ", description='" + description + '\'' +
                ", id=" + id +
                ", status=" + status +
                ", totalPrice=" + totalPrice +
                ", totalProducts=" + totalProducts +
                ", transactionType=" + transactionType +
                ", updatedAt=" + updatedAt +
                '}';
    }

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name="user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name="supplier_id")
    private Supplier supplier;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name="product_id")
    private Product product;




}
