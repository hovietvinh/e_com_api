import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateCategoryDto{
    @ApiProperty({example:"Electronics"})
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name:string;

    @ApiProperty({example:"This is a description"})
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    @MaxLength(255)
    description?:string;

    @ApiProperty({example:"electronics"})
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    @MaxLength(100)
    slug?:string;

    @ApiProperty({example:"https://example.com/image.jpg"})
    @IsString()
    @IsOptional()
    imageUrl?:string;

    @ApiProperty({example:true})
    @IsOptional()
    @IsBoolean()
    isActive?:boolean

}