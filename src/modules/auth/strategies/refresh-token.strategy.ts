import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { PrismaService } from "src/prisma/prisma.service";
import { ExtractJwt, Strategy } from "passport-jwt";
import { Request } from "express";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import * as bcrypt from 'bcrypt'

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(Strategy, "jwt-refresh"){

    constructor(
        private configService: ConfigService,
        private prisma: PrismaService
    ){
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>("JWT_REFRESH_SECRET") ?? "DEFAULTREFRESHSECRET2025",
            passReqToCallback: true
        })
    }

    async validate(req:Request, payload:{sub:string, email:string}){
        console.log('Refreshtoken validate called');
        console.log('payload' , payload);

        const authHeader = req.headers.authorization;
        if(!authHeader){
            throw new UnauthorizedException("Unauthorized - Refresh token not provided")
        }
        const refreshToken = authHeader?.split(" ")?.[1]
        if(!refreshToken){
            throw new UnauthorizedException("Unauthorized - Refresh token is empty")
        }
        const user = await this.prisma.user.findUnique({
            where:{id:payload.sub},
            select:{
                id:true,
                refreshToken:true
            }
        })
        if(!user || !user?.refreshToken){
            throw new UnauthorizedException("Unauthorized - User not found")
        }
        const refreshTokenMatches = await bcrypt.compare(refreshToken,user.refreshToken)
        if(!refreshTokenMatches){
            throw new UnauthorizedException("Unauthorized - Refresh token does not match")
        }
        return {
            id:payload.sub,
            email:payload.email
        }
        
    }

}