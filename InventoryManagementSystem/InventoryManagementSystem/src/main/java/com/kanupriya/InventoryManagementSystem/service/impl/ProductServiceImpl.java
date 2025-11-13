package com.kanupriya.InventoryManagementSystem.service.impl;

import com.kanupriya.InventoryManagementSystem.dto.ProductDTO;
import com.kanupriya.InventoryManagementSystem.dto.Response;
import com.kanupriya.InventoryManagementSystem.entity.Category;
import com.kanupriya.InventoryManagementSystem.entity.Product;
import com.kanupriya.InventoryManagementSystem.exceptions.NotFoundException;
import com.kanupriya.InventoryManagementSystem.repository.CategoryRepository;
import com.kanupriya.InventoryManagementSystem.repository.ProductRepository;
import com.kanupriya.InventoryManagementSystem.service.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.modelmapper.TypeToken;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductServiceImpl implements ProductService {
    private final ProductRepository productRepository;

    private final ModelMapper modelMapper;

    private final CategoryRepository categoryRepository;

    private static final String Image_Directory=System.getProperty("user.dir")+"/product-images";

    //save image in frontend
    private static final String IMAGE_DIRECTORY_FRONTEND="C:/Users/kamle/Desktop/ComputerInventorySystem//InventoryManagementSystemFrontend//ims-angular/public/products/";

    @Override
    public Response saveProduct(ProductDTO productDTO, MultipartFile imageFile) {

        Category category=categoryRepository.findById(productDTO.getCategoryId())
                .orElseThrow(()->new NotFoundException("Category not found"));

        Product productToSave= Product.builder()
                .name(productDTO.getName())
                .sku(productDTO.getSku())
                .price(productDTO.getPrice())
                .stockQuantity(productDTO.getStockQuantity())
                .description(productDTO.getDescription())
                .category(category)
                .build();

        if(imageFile!=null)
        {
            String imagePath=saveImageFrontend(imageFile);
            productToSave.setImageUrl(imagePath);
        }
        productRepository.save(productToSave);
        log.info("Product saved with name: {}", productDTO.getName());
        return Response.builder()
                .status(200)
                .message("Product saved successfully")
                .build();
    }



    @Override
    public Response updateProduct(ProductDTO productDTO, MultipartFile imageFile) {

        Product existingProduct=productRepository.findById(productDTO.getProductId() )
                .orElseThrow(()->new NotFoundException("Product not found"));

        if(imageFile!=null && !imageFile.isEmpty())
        {
            String imagePath=saveImageFrontend(imageFile);
            existingProduct.setImageUrl(imagePath);
        }

        if(productDTO.getCategoryId()!=null &&productDTO.getCategoryId()>0)
        {
            Category category=categoryRepository.findById(productDTO.getCategoryId())
                    .orElseThrow(()->new NotFoundException("Category not found"));
            existingProduct.setCategory(category);

        }
        if(productDTO.getName()!=null  && !productDTO.getName().isBlank())
        {
            existingProduct.setName(productDTO.getName());
        }

        if(productDTO.getSku()!=null  && !productDTO.getSku().isBlank())
        {
            existingProduct.setSku(productDTO.getSku());
        }

        if(productDTO.getPrice()!=null  && productDTO.getPrice().compareTo(BigDecimal.ZERO)>=0)
        {
            existingProduct.setPrice(productDTO.getPrice());
        }

        if(productDTO.getStockQuantity()!=null  && productDTO.getStockQuantity()>=0)
        {
            existingProduct.setStockQuantity(productDTO.getStockQuantity());
        }

        if(productDTO.getDescription()!=null  && !productDTO.getDescription().isBlank())
        {
            existingProduct.setDescription(productDTO.getDescription());
        }


        productRepository.save(existingProduct);

        return Response.builder()
                .status(200)
                .message("Product updated successfully")
                .build();
    }

    @Override
    public Response getAllProducts() {
        List<Product> products=productRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
        List<ProductDTO> productDTOS=modelMapper.map(products, new TypeToken<List<ProductDTO>>() {}.getType());
        return Response.builder()
                .status(200)
                .message("Products fetched successfully")
                .products(productDTOS)
                .build();
    }

    @Override
    public Response getProductById(Long id) {
        Product product=productRepository.findById(id).orElseThrow(()->new NotFoundException("Product not found"));
        ProductDTO productDTO=modelMapper.map(product, ProductDTO.class);
        return Response.builder()
                .status(200)
                .message("Product fetched successfully")
                .product(productDTO)
                .build();
    }

    @Override
    public Response deleteProduct(Long id) {

        productRepository.findById(id).orElseThrow(()->new NotFoundException("Product not found"));
        productRepository.deleteById(id);
        log.info("Product deleted with id: {}", id);
        return Response.builder()
                .status(200)
                .message("Product deleted successfully")
                .build();
    }

    private String saveImage(MultipartFile imageFile) {
        if (imageFile == null || imageFile.isEmpty()) {
            throw new IllegalArgumentException("No file uploaded");
        }

        if (imageFile.getContentType() == null || !imageFile.getContentType().startsWith("image/")) {
            throw new IllegalArgumentException("Only image files are allowed");
        }

        File directory = new File(Image_Directory);
        if (!directory.exists()) {
            boolean created = directory.mkdirs();
            log.info("Directory created: {}", created);
        }

        String uniqueFileName = UUID.randomUUID() + "_" + imageFile.getOriginalFilename();
        String imagePath = Image_Directory + File.separator + uniqueFileName;

        try {
            File destinationFile = new File(imagePath);
            imageFile.transferTo(destinationFile);
            log.info("Image saved at path: {}", destinationFile.getAbsolutePath());
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to save image file", e);
        }

        return imagePath;
    }

    private String saveImageFrontend(MultipartFile imageFile) {

        if (imageFile.getContentType() == null || !imageFile.getContentType().startsWith("image/")) {
            throw new IllegalArgumentException("Only image files are allowed");
        }

        File directory = new File(IMAGE_DIRECTORY_FRONTEND);
        if (!directory.exists()) {
            boolean created = directory.mkdirs();
            log.info("Directory created: {}", created);
        }

        String uniqueFileName = UUID.randomUUID() + "_" + imageFile.getOriginalFilename();
        String imagePath = IMAGE_DIRECTORY_FRONTEND + File.separator + uniqueFileName;

        try {
            File destinationFile = new File(imagePath);
            imageFile.transferTo(destinationFile);
            log.info("Image saved at path: {}", destinationFile.getAbsolutePath());
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to save image file", e);
        }

        return "products/"+uniqueFileName; // Return only the filename for frontend use
    }

}
