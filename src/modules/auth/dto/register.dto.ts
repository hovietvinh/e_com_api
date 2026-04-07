import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator"

export class RegisterDto{
    @ApiProperty({
        description: "User email",
        example:"vinh@gmail.com"
    })
    @IsEmail({},{message:"Invalid email"})
    @IsNotEmpty({message:"Email is required"})
    email:string

    @ApiProperty({
        description: "User password",
        example:"password123"
    })
    @IsString()
    @IsNotEmpty({message:"Password is required"})
    @MinLength(8,{message:"Password must be at least 8 characters"})
    password:string

    @ApiProperty({
        description: "User first name",
        example:"Vinh",
        required:false
    })
    @IsString()
    @IsOptional()
    lastName?:string

    @ApiProperty({
        description: "User last name",
        example:"Nguyen",
        required:false
    })
    @IsString()
    @IsOptional()
    firstName?:string

}