import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import {ConfigService} from "@nestjs/config"
import { PassportStrategy } from "@nestjs/passport";
import {ExtractJwt,Strategy} from "passport-jwt"

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy,"jwt") {
    constructor(private prisma: PrismaService, private config: ConfigService){
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: config.get<string>("JWT_SECRET") || "DEFAULTSECRET2025",
        })
    }

    async validate(payload:{sub:string, email:string}) {
        console.log("paylaod validate jwt strategy", payload);
        
        const user = await this.prisma.user.findUnique({
            where:{id:payload.sub},
            select:{
                id:true,
                email:true,
                firstName:true,
                lastName:true,
                role:true,
                password:false
            }
        })

        if(!user){
            throw new UnauthorizedException("Invalid token")
        }
        return user 
    }
    
}