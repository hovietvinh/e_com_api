import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PaymentsService } from './payments.service';
import { CreatePaymentIntentApiResponseDto, PaymentApiResponseDto } from './dto/payment-response.dto';
import { CreatePaymentIntentDto } from './dto/create-payment-indent.dto';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { ConfirmPaymentDto } from './dto/confirm-payment.dto';

@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiTags('payments')
@ApiBearerAuth("JWT-auth")
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService){}

    @Post('create-intent')
    @ApiOperation({
        summary:"Create payment intent"
    })
    @ApiCreatedResponse({
        description:"Payment intent created successfully",
        type:CreatePaymentIntentApiResponseDto
    })
    async createPaymentIntent(@Body() createPaymentIntentDto:CreatePaymentIntentDto, @GetUser('id') userId:string):Promise<CreatePaymentIntentApiResponseDto>{
        return await this.paymentsService.createPaymentIntent(createPaymentIntentDto, userId)

    }
    
    @Post('confirm')
    @ApiOperation({
        summary:"Confirm payment"
    })
    @ApiResponse({
        description:"Payment confirmed successfully",
    })
    async confirmPayment(@Body('paymentId') confirmPaymentDto:ConfirmPaymentDto,@GetUser('id') userId:string):Promise<PaymentApiResponseDto>{
        return await this.paymentsService.confirmPayment(confirmPaymentDto, userId)

    }

    @Get()
    @ApiOperation({
        summary:"Get all payments for current user"
    })
    async findAll(@GetUser('id') userId:string):Promise<PaymentApiResponseDto[]>{
        return await this.paymentsService.findAll(userId)
    }
    


}
