import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order, OrderItem, OrderStatus, Product, User } from '@prisma/client';
import { OrderApiResponseDto, OrderResponseDto } from './dto/order-response.dto';
import { QueryOrderDto } from './dto/query-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { retry } from 'rxjs';

@Injectable()
export class OrdersService {
    constructor(
        private readonly prisma: PrismaService
    ){}

    
    async createOrder(body:CreateOrderDto,id:string):Promise<OrderApiResponseDto<OrderResponseDto>>{
        const {items,shippingAddress} = body

        for(const item of items){
            const product = await this.prisma.product.findUnique({
                where:{
                    id:item.productId
                }
            })

            if(!product){
                throw new NotFoundException("Product not found")
            }

            if(product.stock < item.quantity){
                throw new BadRequestException("Not enough stock")
            }
        }

        const total = items.reduce((pre,item)=>{
            return pre+item.price*item.quantity
        },0)

        const latestCart = await this.prisma.cart.findFirst({
            where:{
                userId:id,
                checkedOut:false
            },
            orderBy:{
                createdAt:"desc"
            }
        })

        if(!latestCart){
            throw new NotFoundException("Cart not found")
        }

        const order = await this.prisma.$transaction(async(tx)=>{
            const newOrder = await tx.order.create({
                data:{
                    userId:id,
                    totalAmount:total,
                    cartId: latestCart?.id,
                    shippingAddress,
                    status: OrderStatus.PENDING,
                    orderItems:{
                        create:items.map(item=>{
                            return{
                                productId:item.productId,
                                quantity:item.quantity,
                                price:item.price
                            }
                        })
                    }
                },
                include:{
                    orderItems:{
                        include:{
                            product:true
                        }
                    },
                    user:true
                }
            })
            await Promise.all(
                items.map(async(item)=>{
                    return tx.product.update({
                    where:{
                        id:item.productId
                    },
                    data:{
                        stock:{
                            decrement:item.quantity
                        }
                    }
                })
                })
            )
            return newOrder
        })

        return this.wrap(order)
    }


    async findAllForAdmin(query: QueryOrderDto):Promise<
        {
            data:OrderResponseDto[],
            meta:{
                total:number,
                page:number,
                limit:number,
                totalPages:number
            }
        }
    > {
        const {page=1, limit=10, status, search} = query
        const skip = (page-1)*limit
        const where:any = {}
        if(status){
            where.status = status
        }
        if(search){
            where.OR = [
                {
                    id:{
                        contains:search,
                        mode:"insensitive"
                    }
                },
                {
                    orderNumber:{
                        contains:search,
                        mode:"insensitive"
                    }
                },                
            ]
        }
        const [orders,total] = await Promise.all([
            this.prisma.order.findMany({
                where,
                include:{
                    orderItems:{
                        include:{
                            product:true
                        }
                    },
                    user:true
                },
                orderBy:{
                    createdAt:"desc"
                },
                skip,
                take:limit
            }),
            this.prisma.order.count({
                where
            })
        ])
        return {
            data:orders.map(order=>this.map(order)),
            meta:{
                total,
                page,
                limit,
                totalPages:Math.ceil(total/limit)
            }
        }
    }

    async findAllForUser(query: QueryOrderDto,id:string):Promise<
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
        const {page=1, limit=10, status, search} = query
        const skip = (page-1)*limit
        const where:any = {userid:id}
        if(status){
            where.status = status
        }
        if(search){
            where.OR = [
                {
                    id:{
                        contains:search,
                        mode:"insensitive"
                    }
                }              
            ]
        }

        const [orders,total] = await Promise.all([
            this.prisma.order.findMany({
                where,
                include:{
                    orderItems:{
                        include:{
                            product:true
                        }
                    },
                    user:true
                },
                orderBy:{
                    createdAt:"desc"
                },
                skip,
                take:limit
            }),
            this.prisma.order.count({
                where
            })
        ])
        return {
            data:orders.map(order=>this.map(order)),
            meta:{
                total,
                page,
                limit,
                totalPages:Math.ceil(total/limit)
            }
        }

    }

    async findOne(orderId: string,userId?:string):Promise<OrderApiResponseDto<OrderResponseDto>>{
        const where:any = {id:orderId}
        if(userId){
            where.userId = userId
        }
        const order = await this.prisma.order.findUnique({
            where,
            include:{
                orderItems:{
                    include:{
                        product:true
                    }
                },
                user:true
            }
        })

        if(!order){
            throw new NotFoundException("Order not found")
        }

        return this.wrap(order)
    }

    async update(id:string, body:UpdateOrderDto,userId?:string):Promise<OrderApiResponseDto<OrderResponseDto>>{
        const where:any = {id}
        if(userId){
            where.userId = userId
        }
        const existingOrder = await this.prisma.order.findUnique({
            where
        })
        if(!existingOrder){
            throw new NotFoundException("Order not found")
        }

        const updated = await this.prisma.order.update({
            where,
            data:body,
            include:{
                orderItems:{
                    include:{
                        product:true
                    }
                },
                user:true
            
            }
        })
        return this.wrap(updated)

    }

    async cancel(id:string,userId?:string):Promise<OrderApiResponseDto<OrderResponseDto>>{
        const where:any = {id}
        if(userId){
            where.userId = userId
        }
        const order = await this.prisma.order.findFirst({
            where,
            include:{
                orderItems:{
                    include:{
                        product:true
                    }
                },
            }
        })

        if(!order){
            throw new NotFoundException("Order not found")
        }

        if(order.status !== OrderStatus.PENDING){
            throw new BadRequestException("Only pending orders can be cancelled")
        }

        const cancelled = await this.prisma.$transaction(async(tx)=>{
            for(const item of order.orderItems){
                await tx.product.update({
                    where:{
                        id:item.productId
                    },
                    data:{
                        stock:{
                            increment:item.quantity
                        }
                    }
                })
            }
            return tx.order.update({
                where,
                data:{
                    status:OrderStatus.CANCELLED
                },
                include:{
                    orderItems:{
                        include:{
                            product:true
                        }
                    },
                    user:true
                }
            })
        })

        return this.wrap(cancelled)
    }


    private wrap(order:Order & {orderItems: (OrderItem & {product:Product})[],user:User}):OrderApiResponseDto<OrderResponseDto>{
        return {
            success:true,
            data:this.map(order),
            message:"Order created successfully"
        }
    }

    private map(order:Order & {orderItems: (OrderItem & {product:Product})[],user:User}):OrderResponseDto{
        return {
            id:order.id,
            userId:order.userId,
            status:order.status,
            shippingAddress:order?.shippingAddress??'',
            total:Number(order.totalAmount),
            createdAt:order.createdAt,
            updatedAt:order.updatedAt,
            orderItems:order.orderItems.map(item=>{
                return {
                    id:item.id,
                    productId:item.productId,
                    productName:item.product.name,
                    quantity:item.quantity,
                    price:Number(item.price),
                    subTotal:Number(item.price)*item.quantity,
                    orderId:item.orderId,
                    createdAt:new Date(item.createdAt),
                    updatedAt:new Date(item.updatedAt)
                }
            }),
            ...(order.user && {
                userEmail:order.user.email,
                userFirstName:order.user.firstName,
                userLastName:order.user.lastName,
            }),
        



        }
    }
}