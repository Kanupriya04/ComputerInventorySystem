package com.kanupriya.InventoryManagementSystem.service.impl;

import com.kanupriya.InventoryManagementSystem.dto.CategoryDTO;
import com.kanupriya.InventoryManagementSystem.dto.Response;
import com.kanupriya.InventoryManagementSystem.entity.Category;
import com.kanupriya.InventoryManagementSystem.entity.User;
import com.kanupriya.InventoryManagementSystem.repository.CategoryRepository;
import com.kanupriya.InventoryManagementSystem.service.CategoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.modelmapper.TypeToken;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    private final ModelMapper modelMapper;


    @Override
    public Response createCategory(CategoryDTO categoryDTO) {
        Category categoryToSave= modelMapper.map(categoryDTO, Category.class);
        categoryRepository.save(categoryToSave);
        log.info("Category created with name: {}", categoryDTO.getName());
        return Response.builder()
                .status(200)
                .message("Category created successfully")
                .build();
    }

    @Override
    public Response getAllCategories() {

        List<Category> categories=categoryRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));

        List<CategoryDTO> categoryDTOS=modelMapper.map(categories, new TypeToken<List<CategoryDTO>>() {}.getType());



        return Response.builder()
                .status(200)
                .message("Categories fetched successfully")
                .categories(categoryDTOS)
                .build();
    }

    @Override
    public Response getCategoryById(Long id) {
        Category category=categoryRepository.findById(id).orElseThrow(()->new RuntimeException("Category not found"));

        CategoryDTO categoryDTO=modelMapper.map(category, CategoryDTO.class);
        return Response.builder()
                .status(200)
                .message("Category fetched successfully")
                .category(categoryDTO)
                .build();
    }

    @Override
    public Response updateCategory(Long id, CategoryDTO categoryDTO) {
        Category existingcategory=categoryRepository.findById(id).orElseThrow(()->new RuntimeException("Category not found"));
        existingcategory.setName(categoryDTO.getName());
        categoryRepository.save(existingcategory);
        log.info("Category updated with id: {}", id);
        return Response.builder()
                .status(200)
                .message("Category updated successfully")
                .build();
    }

    @Override
    public Response deleteCategory(Long id) {

        categoryRepository.findById(id).orElseThrow(()->new RuntimeException("Category not found"));
        categoryRepository.deleteById(id);
        log.info("Category deleted with id: {}", id);
        return Response.builder()
                .status(200)
                .message("Category deleted successfully")
                .build();

    }
}
