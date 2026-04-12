import { ApiProperty } from "@nestjs/swagger";

export class PaymentResponseDto{
    @ApiProperty()
    id:string;

    @ApiProperty()
    orderId:string

    @ApiProperty()
    amount:number

    @ApiProperty()
    userId:string

    @ApiProperty()
    currency:string

    @ApiProperty({
        enum:['PENDING', 'COMPLETED', 'FAILED', 'CAMCELLED']
    })
    status:string

    @ApiProperty({nullable:true})
    paymentMethod:string|null


    @ApiProperty({nullable:true})
    transactionId:string|null

    @ApiProperty()
    createdAt:Date

    @ApiProperty()
    updatedAt:Date

}

export class CreatePaymentIntentResponse{
    @ApiProperty()
    clientSecret:string

    @ApiProperty()
    paymentId:string
}
export class PaymentApiResponseDto{
    @ApiProperty({
        example:true
    })
    success: boolean;

    @ApiProperty({
        type:CreatePaymentIntentResponse
    })
    data:PaymentResponseDto

    @ApiProperty({required:false})
    message?:string;

}
export class CreatePaymentIntentApiResponseDto{
    @ApiProperty({
        example:true
    })
    success: boolean;

    @ApiProperty({
        type:CreatePaymentIntentResponse
    })
    data:CreatePaymentIntentRespon se

    @ApiProperty({required:false})
    message?:string;

}