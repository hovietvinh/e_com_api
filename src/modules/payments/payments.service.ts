import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePaymentIntentDto } from './dto/create-payment-indent.dto';
import Stripe from 'stripe'
import { OrderStatus, PaymentStatus, Prisma } from '@prisma/client';
import { CreatePaymentIntentApiResponseDto, PaymentApiResponseDto, PaymentResponseDto } from './dto/payment-response.dto';
import { ConfirmPaymentDto } from './dto/confirm-payment.dto';
@Injectable()
export class PaymentsService {
    private stripe: Stripe;
    constructor(
        private readonly prisma:PrismaService,
    ){
        this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
    }

    async createPaymentIntent(createPaymentIntentDto:CreatePaymentIntentDto, userId:string):Promise<CreatePaymentIntentApiResponseDto>{{
        const {orderId, amount, currency='usd'} = createPaymentIntentDto
        const order = await this.prisma.order.findFirst({
            where:{
                id:orderId,
                userId
            }
        })

        if(!order){
            throw new NotFoundException("Order not found")
        }

        const existingPayment = await this.prisma.payment.findFirst({
            where:{
                orderId
            }
        })
        if(existingPayment && existingPayment.status === PaymentStatus.COMPLETED){
            throw new NotFoundException("Payment already completed")
        }

        const paymentIntent = await this.stripe.paymentIntents.create({
            amount:Math.round(amount*100),
            currency,
            metadata:{
                orderId,
                userId
            }
        })

        const payment = await this.prisma.payment.create({
            data:{
                orderId,userId,currency,amount,
                status:PaymentStatus.PENDING,
                paymentMethod:"STRIPE",
                transactionId:paymentIntent.id
            }
        })

        return {
            succuess:true,
            data:{
                clientSecret:paymentIntent.client_secret!,
                paymentId:payment.id
            },
            message:"Payment intent created successfully"
        }





        
    }}

    async confirmPayment(confirmPaymentDto:ConfirmPaymentDto, userId:string):Promise<PaymentApiResponseDto>{
        const {paymentIntentId, orderId} = confirmPaymentDto
        const payment = this.prisma.payment.findFirst({
            where:{
                orderId,
                userId,
                transactionId:paymentIntentId
            
            }
        })
        if(!payment){
            throw new NotFoundException("Payment not found")
        }

        if(payment.status === PaymentStatus.COMPLETED){
            throw new BadRequestException('Payment already conpleted')
        }

        const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId)
        if(paymentIntent.status !== 'succeeded'){
            throw new BadRequestException('Payment not completed')
        }

        const [updatedPayment] = await this.prisma.$transaction([
            this.prisma.payment.update({
                where:{id:payment.id},
                data:{
                    status:PaymentStatus.COMPLETED
                }
            }),
            this.prisma.order.update({
                where:{id:orderId},
                data:{
                    status:OrderStatus.PROCESSING
                }
            })
        ])
    
        const order = await this.prisma.order.findFirst({
            where:{
                id:orderId
            }
        })
        if(order?.cartId){
            await this.prisma.cart.update({
                where:{
                    id:order.cartId
                },
                data:{
                    checkedOut:true
                }
            })
        }
        return {
            success:true,
            message:"Payment confirmed successfully",
            data:this.mapToPaymentResponse(updatedPayment)
        }
    }
    async findAll(userId:string){
        const payments = await this.prisma.payment.findMany({
            where:{
                userId
            },
            orderBy:{
                createdAt:'desc'
            }
        })
        return payments.map(payment => this.mapToPaymentResponse(payment))
    }
    async mapToPaymentResponse(data:{
        id:string,
        orderId:string,
        userId:string,
        amount:Prisma.Decimal,
        currency:string,
        status:PaymentStatus,
        paymentMethod:string|null,
        transactionId:string|null,
        createdAt:Date,
        updatedAt:Date,
    }):Promise<PaymentResponseDto>{
        return {
            id:data.id,
            orderId:data.orderId,
            userId:data.userId,
            amount:data.amount.toNumber(),
            currency:data.currency,
            status:data.status,
            paymentMethod:data.paymentMethod,
            transactionId:data.transactionId,
            createdAt:data.createdAt,
            updatedAt:data.updatedAt
        }
    }
}

