# Product Backend Guide (Spring Boot)

This guide explains, step by step, how the Product feature works in the backend of InventoryManagementSystem. It covers the data model, DTO mapping, validation, security, endpoints, business logic, image handling, responses, and sample requests.

- Tech stack: Java 17+, Spring Boot, Spring MVC, Spring Security, Spring Data JPA, ModelMapper, Lombok, MySQL
- Main files
  - Controller: `controller/ProductController.java`
  - Service: `service/ProductService.java`, `service/impl/ProductServiceImpl.java`
  - Repository: `repository/ProductRepository.java`
  - Entity: `entity/Product.java`
  - DTO: `dto/ProductDTO.java`
  - Mapper config: `config/ModelMapperConfig.java`

---

## 1) Data Model: Product Entity

Location: `src/main/java/com/kanupriya/InventoryManagementSystem/entity/Product.java`

Table: `products`

Fields:
- id (Long, PK, auto-generated)
- name (String, required)
- sku (String, required, unique)
- price (BigDecimal, positive)
- stockQuantity (Integer, >= 0)
- description (String, optional)
- imageUrl (String, optional)
- expiryDate (LocalDateTime, optional)
- updatedAt (LocalDateTime, optional)
- createdAt (LocalDateTime, default now, final)
- category (ManyToOne → Category)

Validation annotations (enforced before persistence):
- @NotBlank on name and sku
- @Positive on price
- @Min(0) on stockQuantity

Notes:
- `createdAt` is set when the entity is constructed (final now). `updatedAt` isn’t auto-managed here; it’s updated manually in service code (if you add such logic later).
- Relationship: `@ManyToOne` Category via `category_id`.

---

## 2) API DTO: ProductDTO

Location: `src/main/java/com/kanupriya/InventoryManagementSystem/dto/ProductDTO.java`

Purpose: DTO used for requests and responses, mapped using ModelMapper.

Fields:
- id, productId (Long)
- categoryId (Long)
- supplierId (Long) [not used by ProductController; ignore in product flows]
- name, sku, description, imageUrl
- price (BigDecimal)
- stockQuantity (Integer)
- expiryDate, updatedAt, createdAt (LocalDateTime)

Notes:
- `productId` is used to pass the target ID to the update endpoint; `id` is part of response mapping.
- ModelMapper is configured to match fields by name and access private fields.

---

## 3) Repository Layer

Location: `src/main/java/com/kanupriya/InventoryManagementSystem/repository/ProductRepository.java`

- Extends `JpaRepository<Product, Long>`.
- Provides CRUD operations out-of-the-box.
- No custom queries are defined for Product currently.

---

## 4) Service Layer

Interfaces & Implementation:
- `ProductService.java`: defines the operations.
- `ProductServiceImpl.java`: contains the business logic.

Shared dependencies:
- `ProductRepository` for DB operations
- `CategoryRepository` to validate/resolve the category
- `ModelMapper` for entity↔DTO mapping
- `Lombok @Slf4j` for logging

Image storage constants in `ProductServiceImpl`:
- Backend image dir (unused in current flows): `System.getProperty("user.dir") + "/product-images"`
- Frontend image dir (used):
  `C:/Users/kamle/Desktop/ComputerInventorySystem//InventoryManagementSystemFrontend//ims-angular/public/products/`

Images are saved to the frontend project’s public folder; the returned `imageUrl` is a relative path like `products/<uuid>_<originalName>`.

---

## 5) Controller Layer (Endpoints)

Location: `src/main/java/com/kanupriya/InventoryManagementSystem/controller/ProductController.java`

Base path: `/api/products`

Security:
- `@PreAuthorize("hasAuthority('ADMIN')")` protects add, update, delete endpoints.
- Read endpoints (get all/by id) are public (but may still require authentication based on your global security config).

### 5.1) Add Product
- Method: POST
- Path: `/api/products/add`
- Security: ADMIN only
- Content type: `multipart/form-data`
- Parameters:
  - imageFile: MultipartFile (required)
  - name: String (required)
  - sku: String (required)
  - price: BigDecimal (required)
  - stockQuantity: Integer (required)
  - description: String (optional)
  - categoryId: Long (required)

Flow (Service):
1) Validate `categoryId` exists via `CategoryRepository`.
2) Build a new `Product` (without imageUrl initially).
3) If `imageFile` present: validate content-type starts with `image/`, create frontend dir if needed, generate UUID filename, save the image to the frontend path, set `imageUrl` to `products/<filename>`.
4) Save product to DB.
5) Return `Response` with status=200 and a success message.

Returns: `Response` wrapper (status, message; no product body on success).

### 5.2) Update Product
- Method: PUT
- Path: `/api/products/update`
- Security: ADMIN only
- Content type: `multipart/form-data`
- Parameters (all optional except `productId`):
  - imageFile: MultipartFile (optional)
  - name, sku: String (optional)
  - price: BigDecimal (optional)
  - stockQuantity: Integer (optional)
  - description: String (optional)
  - categoryId: Long (optional)
  - productId: Long (required)

Flow (Service):
1) Load existing product by `productId` or throw NotFoundException.
2) If `imageFile` provided: validate and save (same as Add), update `imageUrl`.
3) If `categoryId` provided: load and set Category.
4) For each non-null and valid field (name, sku, price >= 0, stockQuantity >= 0, description not blank): update the entity.
5) Save and return success `Response`.

Returns: `Response` wrapper (status, message).

### 5.3) Get All Products
- Method: GET
- Path: `/api/products/all`
- Security: Public (unless global rules apply)

Flow (Service):
1) Fetch all products sorted by `id` desc.
2) Map to `ProductDTO` list using `ModelMapper`.
3) Wrap in `Response` with `products` set.

Returns: `Response { status, message, products: ProductDTO[] }`.

### 5.4) Get Product by ID
- Method: GET
- Path: `/api/products/{id}`
- Security: Public (unless global rules apply)

Flow (Service):
1) Find product by id or throw NotFoundException.
2) Map entity to `ProductDTO`.
3) Return in `Response` with `product` set.

Returns: `Response { status, message, product: ProductDTO }`.

### 5.5) Delete Product
- Method: DELETE
- Path: `/api/products/delete/{id}`
- Security: ADMIN only

Flow (Service):
1) Ensure product exists; if not, throw NotFoundException.
2) Delete by id.
3) Return success `Response`.

Returns: `Response` wrapper.

---

## 6) Response Wrapper

Location: `dto/Response.java`

Common wrapper for all APIs with these relevant fields:
- status (int), message (String)
- product (ProductDTO), products (List<ProductDTO>)
- timestamp (LocalDateTime; set automatically)

Example success (get all):
```
{
  "status": 200,
  "message": "Products fetched successfully",
  "products": [ { ...ProductDTO }, ... ],
  "timestamp": "2025-10-26T10:45:12.345"
}
```

---

## 7) ModelMapper Configuration

Location: `config/ModelMapperConfig.java`

- Field matching enabled
- Private field access allowed
- STANDARD matching strategy

This lets DTO and Entity with identical field names map seamlessly.

---

## 8) Error Handling

Thrown exceptions in this flow:
- `NotFoundException("Product not found")` or `("Category not found")`
- `IllegalArgumentException` for image upload issues (e.g., non-image content type)

These are typically handled by a global exception handler (if configured) and rendered as proper error responses.

---

## 9) Image Handling Details

- Validation: only Content-Type starting with `image/` is allowed.
- Destination: images are saved to the frontend’s public/products folder, creating the folder if missing.
- Filename: `UUID + '_' + originalFilename` to avoid collisions.
- Return value: relative path `products/<uuid>_<name>` stored in DB as `imageUrl`. The frontend can serve it directly.

Caveat: A second, backend-local image saver exists (`saveImage`) writing under `<project>/product-images`, but the current flows use `saveImageFrontend`.

---

## 10) Security

- Add/Update/Delete require `hasAuthority('ADMIN')`.
- Public reads may still be constrained by your overarching security config (JWT, roles).

---

## 11) Sample Requests

Add product (multipart/form-data):
```
curl -X POST "http://localhost:5050/api/products/add" \
  -H "Authorization: Bearer <JWT>" \
  -F imageFile=@"/path/to/image.jpg" \
  -F name="LED TV" \
  -F sku="TV-55-4K" \
  -F price=49999.99 \
  -F stockQuantity=10 \
  -F description="55 inch 4K UHD TV" \
  -F categoryId=1
```

Update product:
```
curl -X PUT "http://localhost:5050/api/products/update" \
  -H "Authorization: Bearer <JWT>" \
  -F productId=42 \
  -F price=47999.99 \
  -F stockQuantity=12
```

Get all:
```
curl -X GET "http://localhost:5050/api/products/all"
```

Get by id:
```
curl -X GET "http://localhost:5050/api/products/42"
```

Delete:
```
curl -X DELETE "http://localhost:5050/api/products/delete/42" \
  -H "Authorization: Bearer <JWT>"
```

---

## 12) Timestamps

- Product.createdAt: set when the entity is constructed (final now).
- Product.updatedAt: set manually (add logic if you want to track updates).
- In responses, ProductDTO carries `createdAt` and `updatedAt` if mapped from the entity.

---

## 13) Troubleshooting

- 400 Bad Request on image upload: ensure you send `multipart/form-data` and a real image file (Content-Type starts with `image/`).
- 404 Not Found: verify product/category IDs exist.
- 403 Forbidden: ensure the caller has `ADMIN` authority for write operations.
- Image not visible in frontend: confirm the saved path and that the frontend serves `public/products` directory.

---

## 14) How to Export this Guide to PDF

Option A: VS Code
- Install the "Markdown PDF" extension.
- Open this file and run: Markdown PDF: Export (pdf).

Option B: Browser
- Open the file in a Markdown preview (or a local Markdown viewer).
- Print → Destination: Save as PDF.

Option C: Pandoc
```
pandoc Product-Backend-Guide.md -o Product-Backend-Guide.pdf
```

---

## 15) Version and Paths

- App name: `InventoryManagementSystem`
- Server default port: 5050 (see `src/main/resources/application.properties`)
- This guide: `InventoryManagementSystem/docs/Product-Backend-Guide.md`

