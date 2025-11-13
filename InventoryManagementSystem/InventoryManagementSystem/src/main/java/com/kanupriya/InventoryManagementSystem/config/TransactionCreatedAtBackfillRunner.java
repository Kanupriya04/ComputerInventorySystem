package com.kanupriya.InventoryManagementSystem.config;

import com.kanupriya.InventoryManagementSystem.entity.Transaction;
import com.kanupriya.InventoryManagementSystem.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class TransactionCreatedAtBackfillRunner implements ApplicationRunner {

    private final TransactionRepository transactionRepository;

    @Override
    public void run(ApplicationArguments args) {
        List<Transaction> missing = transactionRepository.findByCreatedAtIsNull();
        if (missing.isEmpty()) {
            return;
        }
        LocalDateTime now = LocalDateTime.now();
        missing.forEach(t -> {
            t.setCreatedAt(now);
            if (t.getUpdatedAt() == null) {
                t.setUpdatedAt(now);
            }
        });
        transactionRepository.saveAll(missing);
        log.info("Backfilled createdAt for {} transactions", missing.size());
    }
}

