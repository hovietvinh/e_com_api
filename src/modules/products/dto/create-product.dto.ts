import { ApiProperty } from "@nestjs/swagger";
import { Decimal } from "@prisma/client/runtime/library";
import { Transform, Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min, MaxLength, IsBoolean } from "class-validator";

export class CreateProductDto{

    @ApiProperty({example:"Wireless Headphones", maxLength:200})
    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    name:string;


    @ApiProperty({example:"This is example description", maxLength:255,required:false})
    @MaxLength(255)
    @IsOptional()
    @IsString()
    description?:string;

    @ApiProperty({
        example:99.99,
        minimum:0
    })
    @IsNumber({maxDecimalPlaces:2})
    @Min(0)
    @IsNotEmpty()
    price:number;


    @ApiProperty({example:1,minimum:0})
    @Min(0)
    @Type(()=>Number)
    @IsNumber()
    @IsNotEmpty()
    stock:number


    @ApiProperty({example:"WH-001"})
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    sku:string

    @ApiProperty({
        example:"https://example.com/image.jpg",
        required:false
    })
    @IsOptional()
    @IsString()
    imageUrl?:string


    @ApiProperty({
        example:"555e9123-erreaf223123",
        required:true
    })
    @IsString()
    @IsNotEmpty()
    categoryId:string;
    
    @ApiProperty({
        example:true,
        required:false
    })
    @IsBoolean()
    @IsOptional()
    isActive?:boolean


}