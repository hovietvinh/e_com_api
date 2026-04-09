import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsBoolean, IsOptional, IsString, Min } from "class-validator";

export class QueryCategoryDto{
   
    @ApiProperty({example:true,required:false})
    @IsOptional()
    @IsBoolean()
    @Transform(({value})=>{
        if(value ==='true'|| value ===true) return true
        if(value ==='false'|| value ===false) return false
        return undefined
    })
    isActive?:boolean

    @ApiProperty({example:"", required:false})
    @IsOptional()
    @IsString()
    search?:string

    @ApiProperty({example:"1", required:false, default:1})
    @Type(() => Number)
    @IsOptional()
    @Min(1)
    page?: number = 1


    @ApiProperty({example:"10", required:false, default:10})
    @Type(() => Number)
    @IsOptional()
    @Min(1)
    limit?: number = 10

}
