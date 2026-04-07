import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CategoryResponseDto{

    @ApiProperty({example:"555e9123-erreaf223123"})
    id:string;

    @ApiProperty({example:"Electronics"})

    name:string;

    @ApiProperty({example:"Description"})
    description?:string|null;

    @ApiProperty({example:"Slug"})
    slug?:string|null;

    @ApiProperty({example:"Imgage url"})
    imageUrl?:string|null;

    @ApiProperty({example:"is Active?"})
    isActive?:boolean|null

    @ApiProperty({example:"150"})
    productCount:number

    @ApiProperty({description:"Date of creation"})
    createdAt:Date

    @ApiProperty({description:"Date of update"})
    updatedAt:Date

}