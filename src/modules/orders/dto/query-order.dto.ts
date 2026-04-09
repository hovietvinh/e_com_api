import { ApiProperty } from "@nestjs/swagger"
import {  Type } from "class-transformer"
import { IsOptional, IsString, Min } from "class-validator"

export enum OrderStaus{
    PENDING= 'PENDING',
    PROCESSING= 'PROCESSING',
    SHIPPED= 'SHIPPED',
    DELIVERED= 'DELIVERED',
    CANCELLED= 'CANCELLED'
}
export class QueryOrderDto {

    @ApiProperty({example:"", required:false})
    @IsOptional()
    status?:OrderStaus

    @ApiProperty({example:"1", required:false, default:1})
    @IsOptional()
    @Type(() => Number)
    @Min(1)
    page?:number = 1


    @ApiProperty({example:"10", required:false, default:10})
    @Type(() => Number)
    @IsOptional()
    @Min(1)
    limit?:number = 10

    @ApiProperty({example:"",required:false})
    @IsString()
    @IsOptional()
    search?:string

}