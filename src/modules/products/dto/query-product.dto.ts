import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class QueryProductDto{

    @ApiProperty({example:"electronics",required:false})
    @IsString()
    @IsOptional()
    category?:string

    @ApiProperty({example:true,required:false})
    @IsOptional()
    @IsBoolean()
    @Transform(({value})=>{
        if(value ==='true'|| value ===true) return true
        if(value ==='false'|| value ===false) return false
        return undefined
    })
    isActive?:boolean


    @ApiProperty({example:"",required:false})
    @IsString()
    @IsOptional()
    search?:string

    @ApiProperty({example:1,required:false})
    @IsOptional()
    @Transform(({value})=>{
        return parseInt(value)
    })
    @Min(1)
    @IsNumber()
    page?:number=1

    @ApiProperty({example:10,required:false})
    @IsOptional()
    @Transform(({value})=>{
        return parseInt(value)
    })
    @Min(1)
    @IsNumber()
    limit?:number=10


}