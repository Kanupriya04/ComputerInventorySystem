package com.kanupriya.InventoryManagementSystem.repository;

import com.kanupriya.InventoryManagementSystem.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("SELECT t FROM Transaction t WHERE YEAR(t.createdAt) = :year AND MONTH(t.createdAt) = :month")
    List<Transaction> findAllByMonthAndYear(@Param("month") int month, @Param("year") int year);

    @Query(value = """
            SELECT t.* FROM transactions t
            LEFT JOIN products p ON t.product_id = p.id
            WHERE (?1 IS NULL OR ?1 = '' OR
                   LOWER(t.description) LIKE LOWER(CONCAT('%', ?1, '%')) OR
                   LOWER(t.status) LIKE LOWER(CONCAT('%', ?1, '%')) OR
                   LOWER(p.name) LIKE LOWER(CONCAT('%', ?1, '%')) OR
                   LOWER(p.sku) LIKE LOWER(CONCAT('%', ?1, '%')))
            ORDER BY t.id DESC
            """,
            countQuery = """
                    SELECT COUNT(*) FROM transactions t
                    LEFT JOIN products p ON t.product_id = p.id
                    WHERE (?1 IS NULL OR ?1 = '' OR
                           LOWER(t.description) LIKE LOWER(CONCAT('%', ?1, '%')) OR
                           LOWER(t.status) LIKE LOWER(CONCAT('%', ?1, '%')) OR
                           LOWER(p.name) LIKE LOWER(CONCAT('%', ?1, '%')) OR
                           LOWER(p.sku) LIKE LOWER(CONCAT('%', ?1, '%')))
                    """,
            nativeQuery = true)
    Page<Transaction> searchTransactions(String searchText, Pageable pageable);

    // New method: fetch all with null createdAt for backfill
    List<Transaction> findByCreatedAtIsNull();
}