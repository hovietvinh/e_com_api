import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsOptional } from "class-validator";

export class OrderApiResponseDto<T>{

    @ApiProperty()
    success:boolean

    @ApiProperty({type:Object})
    data:T

    @ApiProperty({nullable:true, required:false})
    message:string

}

class OrderItemResponseDto{
    @ApiProperty()
    id:string

    @ApiProperty()
    productId:string

    @ApiProperty()
    productName:string

    @ApiProperty()
    quantity:number

    @ApiProperty()
    price:number

    @ApiProperty()
    subTotal:number

    @ApiProperty()
    orderId:string

    @ApiProperty()
    createdAt:Date

    @ApiProperty()
    updatedAt:Date

}

export class OrderResponseDto{
    @ApiProperty()
    id:string

    @ApiProperty()
    userId:string

    @ApiProperty()
    status:string

    @ApiProperty()
    @IsOptional()
    shippingAddress?:string

    @ApiProperty({
        type:[OrderItemResponseDto]
    })
    orderItems:OrderItemResponseDto[]

    @ApiProperty()
    createdAt:Date

    @ApiProperty()
    updatedAt:Date

    @ApiProperty()
    @IsNumber({maxDecimalPlaces:2})
    total:Number
    
}

