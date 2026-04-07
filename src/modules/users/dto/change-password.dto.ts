import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsString } from "class-validator"

export class ChangePassordDto{
    @ApiProperty({description:"current password"})
    @IsString()
    @IsNotEmpty()
    currentPassword:string

    @ApiProperty({description:"new password"})
    @IsString()
    @IsNotEmpty()
    newPassword:string
}