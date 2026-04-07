import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Role } from '@prisma/client';
import { QueryProductDto } from './dto/query-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@ApiTags('products')
@Controller('products')
export class ProductsController {

    constructor(
        private readonly productsService: ProductsService
    ){}

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create a new product - admin only' })
    @ApiBody({type:CreateProductDto})
    @ApiResponse({ status: 201, description: 'The product has been successfully created.' })
    @ApiResponse({ status: 403, description: 'Forbidden.'})
    async create(@Body() createProductDto: CreateProductDto): Promise<ProductResponseDto>{
        return await this.productsService.create(createProductDto)
    }

    @Get()
    @ApiOperation({ summary: 'Get all products' })
    @ApiResponse({ status: 200, description: 'The products has been successfully retrieved.' })
    async findAll(@Query() queryDto: QueryProductDto): Promise<{data:ProductResponseDto[],meta:{total:number,page:number,limit:number,totalPages:number}}>{
        return await this.productsService.findAll(queryDto)
    }

    @Get(":id")
    @ApiOperation({ summary: 'Get a product by id' })
    @ApiResponse({ status: 200, description: 'The product has been successfully retrieved.' })
    @ApiResponse({ status: 404, description: 'The product not found.' })
    async findOne(@Param('id') id:string){
        return await this.productsService.findOne(id)
    }

    @Patch(":id")
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update a product - admin only' })
    @ApiBody({type:UpdateProductDto})
    @ApiResponse({
        status:200,
        description:'The product has been successfully updated.'
    })
    @ApiResponse({
        status:404,
        description:'The product not found.'
    })
    async update(@Param('id') id:string, @Body() updateProductDto:UpdateProductDto){
        return await this.productsService.update(id, updateProductDto)
    }

    @Patch(":id/stock")
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update a product stock - admin only' })
    @ApiResponse({
        status:200,
        description:'The product stock has been successfully updated.'
    })
    @ApiResponse({
        status:404,
        description:'The product not found.'
    })
    @ApiBody(
        {
            schema:{
                type:'object',
                properties:{
                    quantity:{
                        type:'number',
                        minimum:0,
                        description:'The new stock quantity',
                        example:10

                    }
                }
            }
        }
    )
    async updateStock(@Param('id') id:string, @Body('quantity') quantity:number){
        return await this.productsService.updateStock(id, quantity)
    }

    @Delete(":id")
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Delete a product - admin only' })
    @HttpCode(HttpStatus.OK)
    @ApiResponse({
        status:200,
        description:'The product has been successfully deleted.'
    })
    @ApiResponse({
        status:404,
        description:'The product not found.'
    })
    async delete(@Param('id') id:string){
        return await this.productsService.remove(id)
    }
    




}
