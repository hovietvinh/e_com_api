import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CategoryService } from './category.service';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CategoryResponseDto } from './dto/category-response.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@ApiTags('categories')
@Controller('categories')
export class CategoryController {
    constructor(private categoryService: CategoryService){}
    
    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create a new category - admin only' })
    @ApiBody({type:CreateCategoryDto})
    @ApiResponse({ status: 201, description: 'The category has been successfully created.' })
    @ApiResponse({ status: 403, description: 'Forbidden.'})
    async create(@Body() createCategoryDto: CreateCategoryDto): Promise<CategoryResponseDto>{
        return await this.categoryService.create(createCategoryDto)
    }

    @Get()
    @ApiOperation({ summary: 'Get all categories' })
    @ApiResponse({ status: 200, description: 'The categories have been successfully retrieved.' })
    async findAll(@Query() queryDto:QueryCategoryDto): Promise<{
        data:CategoryResponseDto[],
        meta:{
            total:number
            page:number
            limit:number
            totalPage:number
        }
    }>{
        return await this.categoryService.findAll(queryDto)
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a category by ID' })
    @ApiResponse({ status: 200, description: 'The category has been successfully retrieved.' })
    @ApiResponse({ status: 404, description: 'Category not found.' })
    async findOne(@Param('id') id: string): Promise<CategoryResponseDto>{
        return await this.categoryService.findOne(id)
    }
     

    @Get('slug/:slug')
    @ApiOperation({ summary: 'Get a category by slug' })
    @ApiResponse({status:200, description:'The category has been successfully retrieved.'})
    @ApiResponse({status:404, description:'Category not found.'})
    async findOneBySlug(@Param('slug') slug: string): Promise<CategoryResponseDto>{
        return await this.categoryService.findOneBySlug(slug)
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update a category by ID - admin only' })
    @ApiBody({type:UpdateCategoryDto})
    @ApiResponse({
        status: 200,
        description: 'The category has been successfully updated.',
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async update(@Param('id') id:string, @Body() data:UpdateCategoryDto): Promise<CategoryResponseDto>{
        return await this.categoryService.update(id,data)
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Delete a category by ID - admin only' })
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Delete a category by ID' })
    @ApiResponse({
        status: 200,
        description: 'The category has been successfully deleted.',
    })
    @ApiResponse({ status: 403, description: 'Forbidden.'})
    async delete(@Param('id') id:string): Promise<{message:string}>{
        return await this.categoryService.delete(id)
    }

}
