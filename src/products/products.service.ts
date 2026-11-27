import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument } from './schemas/product.shema';
import { isValidObjectId, Model } from 'mongoose';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
    constructor(
        @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    ) { }

    async create(createProductDto: CreateProductDto): Promise<Product> {
        const createdProduct = new this.productModel(createProductDto);
        return createdProduct.save();
    }
    // async getProductData(page: number, limit: number,search:string,category:string) {
    //     const skip = (page - 1) * limit;
    //     const query:any={};
    //     if(search){
    //         query.name={$regex:search,$options:'i'};
    //     }
    //     const product = await this.productModel.find(query).skip(skip).limit(limit).exec();
    //     const total = await this.productModel.countDocuments(query).exec();
    //     return {product,total};
    // }
    async getProductData(
        page = 1,
        limit = 10,
        search?: string,
        category?: string,
        sortBy:string='price'
    ) {
        page = Math.max(1, Number(page) || 1);
        limit = Math.min(100, Math.max(1, Number(limit) || 10));

        const skip = (page - 1) * limit;

        const query:any = {};

        if (search&&search.trim()) {
            query.name = {
                $regex: search.trim(),
                $options: 'i',
            };
        }
        if (category&&category.trim()) {
            query.category = {
                $regex: category.trim(),
                $options: 'i',
            };
        }

        const [products, total] = await Promise.all([
            this.productModel
                .find(query)
                .sort({[sortBy]:1})
                .skip(skip)
                .limit(limit)
                .exec(),

            this.productModel.countDocuments(query).exec(),
        ]);

        return {
            products,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async getProductDataById(id: string) {
            if (!isValidObjectId(id)) {
                throw new BadRequestException("Invalid Product ID")
            }
            const product = await this.productModel.findById(id).exec();
            if (!product) {
                throw new NotFoundException("Product not found")
            }
            return product;
        }
    async updateProductDataById(updateProductDto: UpdateProductDto, id: string) {
            if (!isValidObjectId(id)) {
                throw new BadRequestException("Invalid Product ID")
            }
            const updateProduct = await this.productModel.findByIdAndUpdate(id, updateProductDto, { new: true, runValidators: true }).exec();
            if (!updateProduct) {
                throw new NotFoundException("Product not found")
            }
            return updateProduct;
        }
    async deleteProductDataById(id: string) {
            if (!isValidObjectId(id)) {
                throw new BadRequestException("Invalid Product ID")
            }
            const deleteProduct = await this.productModel.findByIdAndDelete(id).exec();
            if (!deleteProduct) {
                throw new NotFoundException("Product not found")
            }
            return { message: "Product deleted successfully", deleteProduct };

        }
    }
