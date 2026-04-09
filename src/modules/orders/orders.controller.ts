import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags, ApiTooManyRequestsResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { OrdersService } from './orders.service';
import { ModerateThrottle, RelaxeThrottle } from 'src/common/decorators/custom-throttler.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderApiResponseDto, OrderResponseDto } from './dto/order-response.dto';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { QueryOrderDto } from './dto/query-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@ApiTags('orders')
@Controller('orders')
@ApiBearerAuth("JWT-auth")
@UseGuards(JwtAuthGuard)
export class OrdersController {

    constructor(
        private readonly ordersService: OrdersService
    ){}

    @Post()
    @ModerateThrottle()
    @ApiOperation({summary:"Create order"})
    @ApiBody({type:CreateOrderDto})
    @ApiResponse({ status: 201, description: 'The order has been successfully created.' })
    @ApiTooManyRequestsResponse({description:'Too many requests'})
    async createOrder(@Body() body:CreateOrderDto, @GetUser("id") id:string): Promise<OrderApiResponseDto<OrderResponseDto>>{
        return await this.ordersService.createOrder(body,id)
    }

    @Get("admin/all")
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({summary:"Get all orders - admin only"})
    @ApiResponse({ status: 200, description: 'The orders has been successfully fetched'})
    @RelaxeThrottle()
    @ApiQuery({
        name:'status', required:false, type:String
    })
    @ApiQuery({
        name:'page', required:false, type:Number
    })
    @ApiQuery({
        name:'limit', required:false, type:Number
    })
    @ApiQuery({
        name:'search', required:false, type:String
    })
    async findAllForAdmin(@Query() query: QueryOrderDto){
        return this.ordersService.findAllForAdmin(query)
    }

    @Get()
    @RelaxeThrottle()
    @ApiOperation({summary:"Get all orders for current user"})
    @ApiQuery({
        name:'status', required:false, type:String
    })
    @ApiQuery({
        name:'page', required:false, type:Number
    })
    @ApiQuery({
        name:'limit', required:false, type:Number
    })
    @ApiQuery({
        name:'search', required:false, type:String
    })
    @ApiResponse({
        status:200,
        description:"The orders has been successfully fetched",
    })
    async findAllForUser(@Query() query: QueryOrderDto, @GetUser("id") id:string):Promise<
        {
            data: OrderResponseDto[],
            meta:{
                total:number,
                page:number,
                limit:number,
                totalPages:number
            }
        }
    >{
        return this.ordersService.findAllForUser(query,id)
    }


    @Get("admin/:id")
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    @RelaxeThrottle()
    @ApiOperation({summary:"Get order by id - admin only"})
    @ApiParam({
        name:"id",
        required:true,
        type:String
    })
    @ApiResponse({
        status:200,
        description:"The order has been successfully fetched",
    })
    async findOneByAdmin(@Param("id") id:string):Promise<OrderApiResponseDto<OrderResponseDto>>{
        return this.ordersService.findOne(id)
    }


    @Get(":id")
    @RelaxeThrottle()
    @ApiOperation({summary:"Get order by id"})
    @ApiParam({
        name:"id",
        required:true,
        type:String
    })
    @ApiResponse({
        status:200,
        description:"The order has been successfully fetched",
    })
    async findOneByUser(@Param("id") id:string,@GetUser("id") userId:string):Promise<OrderApiResponseDto<OrderResponseDto>>{
        return await this.ordersService.findOne(id,userId)
    }


    @Patch("admin/:id")
    @Roles(Role.ADMIN)
    @UseGuards(RolesGuard)
    @ModerateThrottle()
    @ApiOperation({summary:"Update order - admin only"})
    @ApiParam({
        name:"id",
        required:true,
        type:String
    })
    @ApiBody({type:UpdateOrderDto})
    @ApiResponse({
        status:200,
        description:"The order has been successfully updated",
    })
    async update(@Param("id") id:string,@Body() body:UpdateOrderDto):Promise<OrderApiResponseDto<OrderResponseDto>>{
        return await this.ordersService.update(id,body)
    }


    @Patch(":id")
    @ApiOperation({summary:"Update order"})
    @ModerateThrottle()
    @ApiParam({
        name:"id",
        required:true,
        type:String
    })
    @ApiBody({type:UpdateOrderDto})
    @ApiResponse({
        status:200,
        description:"The order has been successfully updated",
    })
    async updateByUser(@Param("id") id:string,@Body() body:UpdateOrderDto,@GetUser("id") userId:string):Promise<OrderApiResponseDto<OrderResponseDto>>{
        return await this.ordersService.update(id,body,userId)
    }
    
    @Delete("admin/:id")
    @Roles(Role.ADMIN)
    @UseGuards(RolesGuard)
    @ApiOperation({summary:"Delete order - admin only"})
    @ApiParam({
        name:"id",
        required:true,
        type:String
    })
    async cancelByAdmin(@Param('id') id:string):Promise<OrderApiResponseDto<OrderResponseDto>>{
        return await this.ordersService.cancel(id);
    }

    @Delete(":id")
    @ApiOperation({summary:"Delete order"})
    @ApiParam({
        name:"id",
        required:true,
        type:String
    })
    async cancelByUser(@Param('id') id:string, @GetUser("id") userId:string):Promise<OrderApiResponseDto<OrderResponseDto>>{
        return await this.ordersService.cancel(id,userId);
    }


    
    
}
