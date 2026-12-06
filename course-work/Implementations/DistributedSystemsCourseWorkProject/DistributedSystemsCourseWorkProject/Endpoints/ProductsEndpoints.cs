using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using DistributedSystemsCourseWorkProject.Data;
using DistributedSystemsCourseWorkProject.Dtos;
using DistributedSystemsCourseWorkProject.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace DistributedSystemsCourseWorkProject.Endpoints;

public static class ProductsEndpoints
{
    private const string GetProductEndpointName = "GetProduct";
    
    public static void MapProductsEndpoints(this RouteGroupBuilder app)
    {
        var group = app.MapGroup("/products");
        
        // GET list of all products
        group.MapGet("/", async (string? categoryIds, string[]? brand, string? sortBy, string? search,
            decimal? minPrice, decimal? maxPrice, DatabaseContext db, ClaimsPrincipal user,
            bool includeDeleted = false) =>
        {
            if (includeDeleted && !user.IsInRole("Admin")) includeDeleted = false;
            
            var query = db.Products
                .Include(p => p.Category)
                .AsQueryable();

            if (!string.IsNullOrEmpty(categoryIds))
            {
                var ids = categoryIds.Split(',').Select(long.Parse).ToList();
                query = query.Where(p => ids.Contains(p.CategoryId));
            }
            
            if (brand is { Length: > 0 })
            {
                var brandList = brand.Where(b => !string.IsNullOrWhiteSpace(b)).ToList();
                if (brandList.Count > 0)
                    query = query.Where(p => brandList.Contains(p.Brand));
            }
            
            if (minPrice is not null) query = query.Where(p => p.Price >= minPrice.Value);
            if (maxPrice is not null) query = query.Where(p => p.Price <= maxPrice.Value);
            
            if (!includeDeleted)
            {
                query = query.Where(p => !p.IsDeleted && p.IsActive);
            }
            
            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                
                if (term.StartsWith('#') && long.TryParse(term[1..], out var exactId))
                {
                    query = query.Where(p => p.Id == exactId);
                }
                else
                {
                    var isId = long.TryParse(term, out var idTerm);
                    query = query.Where(p =>
                        p.Name.ToLower().Contains(term) ||
                        p.Brand.ToLower().Contains(term) ||
                        (isId && p.Id == idTerm));
                }
            }
            
            query = sortBy?.ToLower() switch
            {
                "name"        => query.OrderBy(p => p.Name),
                "name_desc"   => query.OrderByDescending(p => p.Name),
                "price"       => query.OrderBy(p => p.Price).ThenBy(p => p.Id),
                "price_desc"  => query.OrderByDescending(p => p.Price).ThenBy(p => p.Id),
                "brand"       => query.OrderBy(p => p.Brand).ThenBy(p => p.Name),
                "newest"      => query.OrderByDescending(p => p.Id),
                _             => query.OrderBy(p => p.Id)
            };
            
            var products = await query
                .Select(p => new ProductDto(
                    p.Id,
                    p.Name,
                    p.Brand,
                    p.Category.Name,
                    p.Description,
                    p.Price,
                    p.IsActive,
                    p.IsDeleted,
                    p.Specifications ?? new Dictionary<string, string>()
                ))
                .ToListAsync();
            
            return Results.Ok(products);
        });
        
        // GET product by id
        group.MapGet("/{id:long}", async (long id, DatabaseContext db) =>
        {
            var product = await db.Products
                .Include(p => p.Category)
                .Where(p => p.Id == id && !p.IsDeleted)
                .Select(p => new ProductDto(
                    p.Id,
                    p.Name,
                    p.Brand,
                    p.Category.Name,
                    p.Description,
                    p.Price,
                    p.IsActive,
                    p.IsDeleted,
                    p.Specifications ?? new Dictionary<string, string>()
                )).FirstOrDefaultAsync();
            
            return product is null ? Results.NotFound() : Results.Ok(product);
        }).WithName(GetProductEndpointName);
        
        // POST create a product
        group.MapPost("/", async (CreateProductDto aNewProduct, DatabaseContext db, 
            [FromServices] IConfiguration config, [FromServices] IHttpClientFactory httpClientFactory) =>
        {
            var category = await db.Categories.FindAsync(aNewProduct.CategoryId);
            if (category is null)
            {
                return Results.BadRequest($"Категория с id={aNewProduct.CategoryId} не беше намерена.");
            }
            
            string finalDescription = aNewProduct.Description;
            if (string.IsNullOrWhiteSpace(finalDescription))
            {
                var client = httpClientFactory.CreateClient();
                var accountId = config["Cloudflare:StudentAccountId"];
                var apiToken = config["Cloudflare:StudentApiToken"];

                var url = $"https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/run/@cf/google/gemma-4-26b-a4b-it";
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiToken);
                
                var specs = aNewProduct.Specifications is { Count: > 0 }
                    ? string.Join("\n", aNewProduct.Specifications.Select(s => $"- {s.Key}: {s.Value}"))
                    : "- (none provided)";
                
                var prompt = $"""
                              You are a technical copywriter for an electronics and games store. Write a precise, factual product description in English.

                              CRITICAL RULES:
                              - Output ONLY plain text. Do NOT use Markdown, bullet points, or bold text.
                              - Keep it to exactly 3 sentences.
                              - Focus strictly on technical specifications and practical use cases.
                              - Ensure all language is strictly Safe For Work (SFW) and contains no ambiguous terminology.
                              - Do NOT mention any brand, manufacturer, product line, series or model name, game name.
                              - Refer to the item in the singular, for example "the processor" or "the mouse", never in the plural, or describe it by its characteristics.
                              - Use ONLY the characteristics listed below. Do not invent specifications.

                              Component type: {category.Name} (describe ONE single item of this type)
                              Characteristics:
                              {specs}
                              """;

                var requestBody = new
                {
                    messages = new[]
                    {
                        new { role = "user", content = prompt }
                    },
                    chat_template_kwargs = new 
                    { 
                        enable_thinking = false, 
                        thinking = false
                    }
                };
                
                var jsonContent = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");

                var response = await client.PostAsync(url, jsonContent);
        
                if (response.IsSuccessStatusCode)
                {
                    var responseJson = await response.Content.ReadAsStringAsync();
                    Console.WriteLine("Cloudflare response: " + responseJson);
                    using var doc = JsonDocument.Parse(responseJson);
                    
                    var content = doc.RootElement
                        .GetProperty("result")
                        .GetProperty("choices")[0]
                        .GetProperty("message")
                        .GetProperty("content")
                        .GetString();
                    
                    finalDescription = content ?? "Описание не може да бъде генерирано.";
                }
                else
                {
                    var errorBody = await response.Content.ReadAsStringAsync();
                    Console.WriteLine("Gemma description error: " + errorBody);
                    finalDescription = "Описанието не можа да бъде генерирано (грешка в модела).";
                }
            }

            var product = new Product
            {
                Name = aNewProduct.Name,
                Brand = aNewProduct.Brand,
                CategoryId = aNewProduct.CategoryId,
                Description = finalDescription,
                Price = aNewProduct.Price,
                IsActive = true,
                IsDeleted = false,
                Specifications = aNewProduct.Specifications ?? new Dictionary<string, string>()
            };
            
            db.Products.Add(product);
            await db.SaveChangesAsync();

            var productDto = new ProductDto(
                product.Id,
                product.Name,
                product.Brand,
                category.Name,
                product.Description,
                product.Price,
                product.IsActive,
                product.IsDeleted,
                product.Specifications
            );
            
            return Results.CreatedAtRoute(GetProductEndpointName, new { id = product.Id }, productDto);
        }).RequireAuthorization("AdminOnly");
        
        // PUT updates a product, само Админ достъпва този endpoint
        group.MapPut("/{id:long}", async (long id, UpdateProductDto updatedProduct, DatabaseContext db) =>
        {
            var product = await db.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.Id == id);
            
            if (product is null)
            {
                return Results.NotFound();
            }
            
            if (product.CategoryId != updatedProduct.CategoryId)
            {
                var categoryExists = await db.Categories.AnyAsync(c => c.Id == updatedProduct.CategoryId);
                if (!categoryExists)
                    return Results.BadRequest($"Категория с id={updatedProduct.CategoryId} не беше намерена.");
            }
            
            product.Name = updatedProduct.Name;
            product.Brand = updatedProduct.Brand;
            product.CategoryId = updatedProduct.CategoryId;
            product.Description = updatedProduct.Description;
            product.Price = updatedProduct.Price;
            product.IsActive = updatedProduct.IsActive ?? product.IsActive;
            product.IsDeleted = updatedProduct.IsDeleted ?? product.IsDeleted;
            product.Specifications = updatedProduct.Specifications ?? product.Specifications;
            
            if (product.IsDeleted) product.IsActive = false;
            await db.SaveChangesAsync();
            
            return Results.NoContent();
        }).RequireAuthorization("AdminOnly");
        
        //PUT възстановяване на изтрит запис
        group.MapPut("/{id:long}/restore", async (long id, DatabaseContext db) =>
        {
            var product = await db.Products.FindAsync(id);
            
            if (product is null)
            {
                return Results.NotFound();
            }
            
            product.IsDeleted = false;
            product.IsActive = true;
    
            await db.SaveChangesAsync();
    
            return Results.NoContent();
        }).RequireAuthorization("AdminOnly");
        
        //DELETE deletes a product
        group.MapDelete("/{id:long}", async (long id, DatabaseContext db) =>
        {
            var product = await db.Products.FindAsync(id);
            
            if (product is null || product.IsDeleted)
            {
                return Results.NotFound();
            }
            
            product.IsDeleted = true;
            product.IsActive = false;
            
            await db.SaveChangesAsync();
            
            return Results.NoContent();
        }).RequireAuthorization("AdminOnly");

        //POST generation of an image for the product based on name, brand and description (from the database)
        group.MapPost("/{id:long}/generate-image", async (long id, DatabaseContext db, 
            [FromServices] IConfiguration config, [FromServices] IHttpClientFactory httpClientFactory) =>
        {
            var product = await db.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.Id == id);
            if (product is null)
            {
                return Results.NotFound();
            }
            
            var accountId = config["Cloudflare:StudentAccountId"];
            var apiToken = config["Cloudflare:StudentApiToken"];
            var model = "@cf/black-forest-labs/flux-2-klein-9b";
            
            var isGame = product.Category.Name.Equals("Games", StringComparison.OrdinalIgnoreCase);
            var prompt = isGame
                ? $"Digital poster artwork for a video game called {product.Name}, wide cinematic landscape scene, no people, no characters, no text, no logos, soft lighting."
                : $"Professional e-commerce studio photo of a {product.Name} ({product.Category.Name}) on a plain white background, product only, centered, soft lighting, no people, no hands, no text, no logos. {product.Description}.";
            Console.WriteLine(prompt);
            
            var client = httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromMinutes(2);
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiToken);
            var url = $"https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/run/{model}";
            
            using var formContent = new MultipartFormDataContent();
            formContent.Add(new StringContent(prompt), "prompt");
            formContent.Add(new StringContent("512"), "width");
            formContent.Add(new StringContent("512"), "height");
            //formContent.Add(new StringContent("25"), "steps");
            
            var response = await client.PostAsync(url, formContent);
            if (!response.IsSuccessStatusCode)
            {
                var errorBody = await response.Content.ReadAsStringAsync();
                return Results.BadRequest($"Cloudflare error: {errorBody}");
            }
            var responseJson = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(responseJson);
            if (!doc.RootElement.TryGetProperty("result", out var result) || 
                !result.TryGetProperty("image", out var imageElement))
            {
                return Results.Problem("Невалиден отговор от Cloudflare модела.");
            }

            var base64Image = imageElement.GetString();
            if (string.IsNullOrEmpty(base64Image))
            {
                return Results.Problem("Генерирано е празно изображение.");
            }
            
            var imageBytes = Convert.FromBase64String(base64Image);
            var existingImage = await db.ProductImages.FirstOrDefaultAsync(i => i.ProductId == id);
            if (existingImage is not null)
            {
                existingImage.Data = imageBytes;
            }
            else
            {
                db.ProductImages.Add(new ProductImage{
                    ProductId = id, 
                    Data = imageBytes,
                });
            }

            await db.SaveChangesAsync();

            return Results.Ok(new {message = "Изображението е генерирано успешно и запазено в базата данни."});
        }).RequireAuthorization("AdminOnly");
        
        //GET вземане на картинка от базата данни, байтове към image
        group.MapGet("/{id:long}/image", async (long id, DatabaseContext db, ClaimsPrincipal user) =>
        {
            var isAdmin = user.IsInRole("Admin");
            var productExists = await db.Products.AnyAsync(p => p.Id == id && (isAdmin || !p.IsDeleted));
            if (!productExists)
            {
                return Results.NotFound();
            }

            var img = await db.ProductImages.FirstOrDefaultAsync(i => i.ProductId == id);
            if (img is null)
            {
                return Results.NotFound();
            }

            return Results.File(img.Data, "image/jpeg");
        });

        // Вземам компании производители по категория.
        group.MapGet("/brands", async (string? categoryIds, DatabaseContext db) =>
        {
            var query = db.Products.Where(p => !p.IsDeleted && p.IsActive).AsQueryable();
            if (!string.IsNullOrEmpty(categoryIds))
            {
                var ids = categoryIds.Split(",").Select(long.Parse).ToList();
                query = query.Where(p => ids.Contains(p.CategoryId));
            }

            var brands = await query.Select(p => p.Brand).Distinct().OrderBy(b => b).ToListAsync();

            return Results.Ok(brands);
        });
        
        // Минимална и максимална цена по категория.
        group.MapGet("/price-range", async (string? categoryIds, DatabaseContext db) =>
        {
            var query = db.Products.Where(p => !p.IsDeleted && p.IsActive);

            if (!string.IsNullOrEmpty(categoryIds))
            {
                var ids = categoryIds.Split(',').Select(long.Parse).ToList();
                query = query.Where(p => ids.Contains(p.CategoryId));
            }

            var range = await query
                .GroupBy(_ => 1)
                .Select(g => new PriceRangeDto(g.Min(p => p.Price), g.Max(p => p.Price)))
                .FirstOrDefaultAsync();

            return Results.Ok(range ?? new PriceRangeDto(0, 0));
        });
        
        // POST: Качване на локална снимка от компютъра
        group.MapPost("/{id:long}/upload-image", async (long id, IFormFile file, DatabaseContext db) =>
        {
            var productExists = await db.Products.AnyAsync(p => p.Id == id);
            if (!productExists) return Results.NotFound();

            if (file.Length == 0) return Results.BadRequest("Empty file.");
            if (file.Length > 5_000_000) return Results.BadRequest("The file must be under 5 MB.");

            using var memoryStream = new MemoryStream();
            await file.CopyToAsync(memoryStream);
            var imageBytes = memoryStream.ToArray();

            var existingImage = await db.ProductImages.FirstOrDefaultAsync(i => i.ProductId == id);
            if (existingImage is not null)
                existingImage.Data = imageBytes;
            else
                db.ProductImages.Add(new ProductImage { ProductId = id, Data = imageBytes });

            await db.SaveChangesAsync();
            return Results.Ok(new { message = "Image uploaded successfully." });
        }).RequireAuthorization("AdminOnly").DisableAntiforgery();
        
        group.MapGet("/categories", async (DatabaseContext db) =>
        {
            var categories = await db.Categories
                .Select(c => new { c.Id, c.Name })
                .OrderBy(c => c.Name)
                .ToListAsync();
            
            return Results.Ok(categories);
        });
    }
}