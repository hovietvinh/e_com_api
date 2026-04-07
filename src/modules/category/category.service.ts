import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CategoryResponseDto } from './dto/category-response.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import { Prisma } from '@prisma/client';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {

    constructor(private prisma : PrismaService){}

    async create(data:CreateCategoryDto): Promise<CategoryResponseDto>{
        const {name, slug ,...rest} = data;
        const categorySlug = slug ?? name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')
        const existingCategory = await this.prisma.category.findFirst({
            where:{
                slug:categorySlug
            }
        })

        if(existingCategory){
            throw new Error('Category already exists')
        }
        const category = await this.prisma.category.create({
            data:{
                name,
                slug:categorySlug,
                ...rest
            }
        })
        return this.transformCategoryResponse(category, 0)
    }

    async findAll(queryCategoryDto:QueryCategoryDto):Promise<
    {
        data:CategoryResponseDto[],
        meta:{
            total:number
            page:number
            limit:number
            totalPage:number
        }
    }>{
        const {isActive, search, page, limit} = queryCategoryDto

        const where: Prisma.CategoryWhereInput = {}
        
        if(isActive!== undefined){
            where.isActive = isActive
        }

        if(search){
            where.OR = [
                {
                    name:{contains:search, mode:'insensitive'}
                },
                {
                    description:{contains:search, mode:"insensitive"}
                },
            ]
        }

        const total = await this.prisma.category.count({
            where
        })

        const categories = await this.prisma.category.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy:{
                createdAt:'desc'
            },
            include:{
                _count:{
                    select:{
                        products:true
                    }
                }
            }
        })

        return {
            data:categories.map(cate=>{
                return {
                    id: cate.id,
                    name: cate.name,
                    description: cate?.description,
                    slug: cate?.slug,
                    imageUrl: cate?.imageUrl,
                    isActive: cate?.isActive,
                    createdAt: cate.createdAt,
                    updatedAt: cate.updatedAt,
                    productCount: cate._count.products
                }
            }),
            meta:{
                total,
                page,
                limit,
                totalPage: Math.ceil(total / limit)
            }
        }

    }

    async findOne(id:string):Promise<CategoryResponseDto>{
        const category = await this.prisma.category.findUnique({
            where:{
                id,
                isActive:true
            },
            include:{
                _count:{
                    select:{
                        products:true
                    }
                }
            }
        })

        if(!category){
            throw new Error('Category not found')
        }
        return this.transformCategoryResponse(category, Number(category._count.products))
    }

    async findOneBySlug(slug:string):Promise<CategoryResponseDto>{
        const category = await this.prisma.category.findUnique({
            where:{
                slug,
            },
            include:{
                _count:{
                    select:{
                        products:true
                    }
                }
            }
        })

        if(!category){
            throw new Error('Category not found')
        }

        return this.transformCategoryResponse(category, Number(category._count.products))
    }

    async update(id:string, data:UpdateCategoryDto):Promise<CategoryResponseDto>{
        const category = await this.prisma.category.findUnique({
            where:{
                id
            }
        })

        if(!category){
            throw new Error('Category not found')
        }

        if(data?.slug && data?.slug !== category.slug){
            const slugTaken = await this.prisma.category.findUnique({
                where:{
                    slug:data.slug
                }
            })
            if(slugTaken){
                throw new Error('Slug already taken')
            }
        }

        const updatedCategory = await this.prisma.category.update({
            where:{
                id
            },
            data,
            include:{
                _count:{
                    select:{
                        products:true
                    }
                }
            }
        })
        return this.transformCategoryResponse(updatedCategory, Number(updatedCategory._count.products))
    }

    async delete(id:string):Promise<{message:string}>{
        const category = await this.prisma.category.findUnique({
            where:{
                id,
            },
            include:{
                _count:{
                    select:{
                        products:true
                    }
                }
            }
        })

        if(!category){
            throw new Error('Category not found')
        }

        if(category._count.products > 0){
            throw new Error('Category has products')
        }

        await this.prisma.category.delete({
            where:{
                id
            }
        })

        return {message:'Category deleted successfully'}
    }



    private transformCategoryResponse(category:any, count:number):CategoryResponseDto{
        return {
            id: category.id,
            name: category.name,
            description: category?.description,
            slug: category?.slug,
            imageUrl: category?.imageUrl,
            isActive: category?.isActive,
            createdAt: category.createdAt,
            updatedAt: category.updatedAt,
            productCount: count
        }
    }

}
