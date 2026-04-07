import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { Category, Prisma, Product } from '@prisma/client';
import { QueryProductDto } from './dto/query-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {

    constructor(private prisma : PrismaService){}
    async create(data:CreateProductDto): Promise<ProductResponseDto>{

        const existingSku = await this.prisma.product.findUnique({
            where:{
                sku:data.sku
            }
        })
        
        if(existingSku){
            throw new Error('SKU already exists')
        }


        const product = await this.prisma.product.create({
            data:{
                ...data,
                price: new Prisma.Decimal(data.price),
            },
            include:{
                category:true
            }
        })
        return this.formatProduct(product)
    }

    async findAll(queryDto: QueryProductDto): Promise<{data:ProductResponseDto[],meta:{total:number,page:number,limit:number,totalPages:number}}>{
        const {isActive, search, page =1, limit =10, category} = queryDto
        const where: Prisma.ProductWhereInput = {}

        if(category){
            where.categoryId = category
        }
        if(isActive !== undefined){
            where.isActive = isActive
        }
        if(search){
            where.OR = [
                {
                    name:{
                        contains:search,
                        mode:'insensitive'
                    }
                },
                {
                    description:{
                        contains:search,
                        mode:'insensitive'
                    }
                }
            ]
        }

        const total = await this.prisma.product.count({where})
        const products = await this.prisma.product.findMany({
            where,
            include:{
                category:true
            },
            skip:(page-1)*limit,
            take:limit,
            orderBy:{
                createdAt:'desc'
            }
        })

        return {
            data: products.map((prod)=>{
                return this.formatProduct(prod)
            }),
            meta:{
                total,
                page,
                limit,
                totalPages: Math.ceil(total/limit)
            }
        }
    }

    async findOne(id:string): Promise<ProductResponseDto>{
        const product = await this.prisma.product.findUnique({
            where:{
                id
            },
            include:{
                category:true
            }
        })
        if(!product){
            throw new Error('Product not found')
        }

        return this.formatProduct(product)
    }

    async update(id:string, data:UpdateProductDto): Promise<ProductResponseDto>{

        const product = await this.prisma.product.findUnique({
            where:{
                id
            }
        })
        if(!product){
            throw new Error('Product not found')
        }

        if(product?.sku && product.sku !== data.sku){
            const skuTaken = await this.prisma.product.findUnique({
                where:{
                    sku:data.sku as string
                }
            })
            if(skuTaken){
                throw new Error('SKU already taken')
            }
        }

        const updateData = {
            ... data
        }

        if(updateData?.price!== undefined){
            (updateData as any).price = new Prisma.Decimal(updateData.price);
        }

        const updatedProduct = await this.prisma.product.update({
            where:{
                id
            },
            data:updateData,
            include:{
                category:true
            }
        })

        return this.formatProduct(updatedProduct)
    }


    async updateStock(id:string, quantity:number){
        const product = await this.prisma.product.findUnique({
            where:{
                id
            }
        })
        if(!product){
            throw new Error('Product not found')
        }

        const newStock = product.stock + quantity
        if(newStock < 0){
            throw new Error('Not enough stock')
        }

        const updatedProduct = await this.prisma.product.update({
            where:{
                id
            },
            data:{
                stock:newStock
            },
            include:{
                category:true
            }
        })

        return this.formatProduct(updatedProduct)
        
    }

    async remove(id:string):Promise<{message:string}>{
        const product = await this.prisma.product.findUnique({
            where:{
                id
            },
            include:{
                orderItem:true
            }
        })
        if(!product){
            throw new Error('Product not found')
        }

        if(product.orderItem.length > 0){
            throw new Error('Product has order items')
        }

        

        await this.prisma.product.delete({
            where:{
                id
            }
        })
        return {
            message:'Product deleted'
        }
    }
    private formatProduct(product:Product & {category:Category}):ProductResponseDto{
        return {
            ...product,
            price: Number(product.price),
            category: product.category.name
        }
    }
    


    
}
