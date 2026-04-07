import { ApiProperty } from "@nestjs/swagger";

export class ProductResponseDto{

    @ApiProperty({example:"555e9123-erreaf223123"})
    id:string

    @ApiProperty({example:"Wireless Headphones"})
    name:string

    @ApiProperty({example:"This is example description"})
    description:string|null

    @ApiProperty({example:99.99})
    price:number


    @ApiProperty({example:10})
    stock:number

    @ApiProperty({example:"https://example.com/image.jpg"})
    imageUrl:string|null

    @ApiProperty({example:true})
    isActive:boolean

    @ApiProperty({description:"Date of creation"})
    createdAt:Date

    @ApiProperty({description:"Date of update"})
    updatedAt:Date

    @ApiProperty({example:"WH-001"})
    sku:string

    @ApiProperty({example:"Headphones"})
    category:string

}