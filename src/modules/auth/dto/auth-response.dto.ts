import { ApiProperty } from "@nestjs/swagger";
import { Role } from "@prisma/client";

export class AuthResponseDto{
    @ApiProperty({
        description: "Access token",
        example:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ey"
    })
    accessToken: string;

    @ApiProperty({
        description: "Refresh token",
        example:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ey"
    })
    refreshToken: string;

    @ApiProperty({
        description: "User information",
        example:{
            id:"1",
            email:"vinh@gmail.com",
            firstName:"Vinh",
            lastName:"Nguyen",
            role:"USER"
        }
    })
    user:{
        id:string;
        email:string;
        firstName:string | null;
        lastName:string | null;
        role: Role
    
    }
}