import { ApiProperty } from "@nestjs/swagger";
import { Role } from "@prisma/client";

export class UserResponseDto{
    @ApiProperty({description:"user id"})
    id:string

    @ApiProperty({description:"user email"})
    email:string

    @ApiProperty({description:"first name", nullable:true})
    firstName:string | null

    @ApiProperty({description:"last name", nullable:true})
    lastName:string | null

    @ApiProperty({description:"user role", enum:Role})
    role:Role

    @ApiProperty({description:"Account created date"})
    createdAt:Date

    @ApiProperty({description:"Last account update date"})
    updatedAt:Date

}