import { Body, Controller, Delete, Get, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, ProductQueryDto, UpdateProductDto } from './dto/product.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('products')
export class ProductsController {
    constructor(
        private readonly productsService: ProductsService
    ) { }

    @Post()
    createProduct(@Body() createProductDto: CreateProductDto ) {
        return this.productsService.create(createProductDto);
    }
    @UseGuards(JwtAuthGuard)
    @Get('/product-data')
    getProductData(@Query() query:ProductQueryDto) {
        return this.productsService.getProductData(query.page,query.limit,query.search,query.category,query.sortBy);
    }
    @Get('/product-data-id')
    getProductDataById(@Query('id') id: string) {
        return this.productsService.getProductDataById(id);
    }
    @Patch('/update-product-data')
    updateProductDataById(@Body() updateProductDto: UpdateProductDto ,@Query('id') id: string) {
        return this.productsService.updateProductDataById(updateProductDto,id);
    }
    @Delete('/delete-product-data')
    deleteProductDataById(@Query('id') id: string) {
        return this.productsService.deleteProductDataById(id);
    }
    
}
