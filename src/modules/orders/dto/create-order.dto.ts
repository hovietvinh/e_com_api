import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsNotEmpty, IsNumber, IsString, Min, ValidateNested } from "class-validator";

class OrderItemDto{
    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    productId:string
    
    @ApiProperty()
    @IsNotEmpty()
    @IsNumber()
    quantity:number

    @ApiProperty({
            example:99.99,
            minimum:0
        })
    @IsNumber({maxDecimalPlaces:2})
    @Min(0)
    @IsNotEmpty()
    @Type(()=>Number)
    price:number;
}
export class CreateOrderDto{
    @ApiProperty({type:[OrderItemDto]})
    @IsArray()
    @ValidateNested({each:true})
    @Type(()=>OrderItemDto)
    items:OrderItemDto[]

    @ApiProperty({required:false})
    @IsString()
    @IsNotEmpty()
    shippingAddress:string
}

