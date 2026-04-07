import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsOptional, IsString } from "class-validator";

export class UpdateUserDto{

    @ApiProperty({ description: "first name", required: false, nullable: true })
    @IsOptional()
    @IsString()
    firstName?: string;

    @ApiProperty({ description: "last name", required: false, nullable: true })
    @IsOptional()
    @IsString()
    lastName?: string;

    @ApiProperty({ description: "user email", required: false, nullable: true })
    @IsOptional()
    @IsEmail()
    email?: string;


}