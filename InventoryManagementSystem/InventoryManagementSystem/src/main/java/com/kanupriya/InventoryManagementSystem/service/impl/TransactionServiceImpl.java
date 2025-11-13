package com.kanupriya.InventoryManagementSystem.service.impl;

import com.kanupriya.InventoryManagementSystem.dto.Response;
import com.kanupriya.InventoryManagementSystem.dto.TransactionDTO;
import com.kanupriya.InventoryManagementSystem.dto.TransactionRequest;
import com.kanupriya.InventoryManagementSystem.entity.Product;
import com.kanupriya.InventoryManagementSystem.entity.Supplier;
import com.kanupriya.InventoryManagementSystem.entity.Transaction;
import com.kanupriya.InventoryManagementSystem.entity.User;
import com.kanupriya.InventoryManagementSystem.enums.TransactionStatus;
import com.kanupriya.InventoryManagementSystem.enums.TransactionType;
import com.kanupriya.InventoryManagementSystem.exceptions.NameValueRequiredException;
import com.kanupriya.InventoryManagementSystem.exceptions.NotFoundException;
import com.kanupriya.InventoryManagementSystem.repository.ProductRepository;
import com.kanupriya.InventoryManagementSystem.repository.SupplierRepository;
import com.kanupriya.InventoryManagementSystem.repository.TransactionRepository;
import com.kanupriya.InventoryManagementSystem.service.TransactionService;
import com.kanupriya.InventoryManagementSystem.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.modelmapper.TypeToken;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;

    private final ModelMapper modelMapper;

    private final SupplierRepository supplierRepository;

    private final UserService userService;

    private final ProductRepository productRepository;


    @Override
    public Response restockInventory(TransactionRequest transactionRequest) {

        Long productId=transactionRequest.getProductId();
        Integer quantity=transactionRequest.getQuantity();
        Long supplierId=transactionRequest.getSupplierId();

        if(supplierId == null) throw new NameValueRequiredException("Supplier ID is required");

        Product product=productRepository.findById(productId)
                .orElseThrow(()->new NotFoundException("Product not found"));

        Supplier supplier=supplierRepository.findById(supplierId)
                .orElseThrow(()->new NotFoundException("Supplier not found"));

        User user=userService.getCurrentLoggedInUser();

        // Update product quantity
        product.setStockQuantity(product.getStockQuantity() + quantity);

        productRepository.save(product);

        log.info("Inventory restocked for product ID: {} by quantity: {}", productId, quantity);

        Transaction transaction= Transaction.builder()
                .transactionType(TransactionType.PURSCHASE)
                .status(TransactionStatus.COMPLETED)
                .product(product)
                .user(user)
                .supplier(supplier)
                .totalProducts(quantity)
                .totalPrice(product.getPrice().multiply(BigDecimal.valueOf(quantity)))
                .description(transactionRequest.getDescription())
                .build();

        transactionRepository.save(transaction);

        return Response.builder()
                .status(200)
                .message("Tansaction made successfully")
                .build();

    }

    @Override
    public Response sell(TransactionRequest transactionRequest) {
        Long productId=transactionRequest.getProductId();
        Integer quantity=transactionRequest.getQuantity();



        Product product=productRepository.findById(productId)
                .orElseThrow(()->new NotFoundException("Product not found"));


        User user=userService.getCurrentLoggedInUser();

        // Update product quantity
        product.setStockQuantity(product.getStockQuantity() - quantity);

        productRepository.save(product);

        log.info("Inventory restocked for product ID: {} by quantity: {}", productId, quantity);

        Transaction transaction= Transaction.builder()
                .transactionType(TransactionType.SALE)
                .status(TransactionStatus.COMPLETED)
                .product(product)
                .user(user)
                .totalProducts(quantity)
                .totalPrice(product.getPrice().multiply(BigDecimal.valueOf(quantity)))
                .description(transactionRequest.getDescription())
                .build();

        transactionRepository.save(transaction);

        return Response.builder()
                .status(200)
                .message("Tansaction Sold successfully")
                .build();

    }

    @Override
    public Response returnToSupplier(TransactionRequest transactionRequest) {
        Long productId=transactionRequest.getProductId();
        Integer quantity=transactionRequest.getQuantity();
        Long supplierId=transactionRequest.getSupplierId();

        if(supplierId == null) throw new NameValueRequiredException("Supplier ID is required");

        Product product=productRepository.findById(productId)
                .orElseThrow(()->new NotFoundException("Product not found"));

        Supplier supplier=supplierRepository.findById(supplierId)
                .orElseThrow(()->new NotFoundException("Supplier not found"));

        User user=userService.getCurrentLoggedInUser();

        // Update product quantity
        product.setStockQuantity(product.getStockQuantity() - quantity);

        productRepository.save(product);

        log.info("Inventory restocked for product ID: {} by quantity: {}", productId, quantity);

        Transaction transaction= Transaction.builder()
                .transactionType(TransactionType.RETURN_TO_SUPPLIER)
                .status(TransactionStatus.PROCESSING)
                .product(product)
                .user(user)
                .supplier(supplier)
                .totalProducts(quantity)
                .totalPrice(BigDecimal.ZERO)
                .description(transactionRequest.getDescription())
                .build();

        transactionRepository.save(transaction);

        return Response.builder()
                .status(200)
                .message("Tansaction Returenrd successfully Initialized")
                .build();
    }

    @Override
    public Response getAllTransactions(int page, int size, String searchText) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));

        Page<Transaction> transactionPage= transactionRepository.searchTransactions(searchText, pageable);

        List<TransactionDTO> transactionDTOS=modelMapper.map(transactionPage.getContent(),
                new TypeToken<List<TransactionDTO>>() {}.getType());

        transactionDTOS.forEach(transactionDTOItem->{
            transactionDTOItem.setUser(null);
            transactionDTOItem.setProduct(null);
            transactionDTOItem.setSupplier(null);
        });

        return Response.builder()
                .status(200)
                .message("Transactions fetched successfully")
                .transactions(transactionDTOS)
                .build();



    }

    @Override
    public Response getTransactionById(Long id) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Transaction not found"));

        TransactionDTO transactionDTO = modelMapper.map(transaction, TransactionDTO.class);
        transactionDTO.getUser().setTransaction(null);

        return Response.builder()
                .status(200)
                .message("Transaction fetched successfully")
                .transaction(transactionDTO)
                .build();
    }

    @Override
    public Response getAllTransactionByMonthAndYear(int month, int year) {
        List<Transaction> transactions=transactionRepository.findAllByMonthAndYear(month, year);



        List<TransactionDTO> transactionDTOS=modelMapper.map(transactions,
                new TypeToken<List<TransactionDTO>>() {}.getType());

        transactionDTOS.forEach(transactionDTOItem->{
            transactionDTOItem.setUser(null);
            transactionDTOItem.setProduct(null);
            transactionDTOItem.setSupplier(null);
        });

        return Response.builder()
                .status(200)
                .message("Transactions fetched successfully")
                .transactions(transactionDTOS)
                .build();
    }

    @Override
    public Response updateTransaction(Long transactionId, TransactionStatus transactionS) {
        Transaction existingTransaction=transactionRepository.findById(transactionId)
                .orElseThrow(()->new NotFoundException("Transaction not found"));

        existingTransaction.setStatus(transactionS);

        existingTransaction.setUpdatedAt(java.time.LocalDateTime.now());

        transactionRepository.save(existingTransaction);

        return Response.builder()
                .status(200)
                .message("Transaction updated successfully")
                .build();

    }
}
